import Order from "../models/order.model.js";
import User from "../models/user.model.js";

/**
 * Dashboard admin – Aggregated / Summary endpoint.
 * Một lần gọi GET /api/admin/dashboard/stats trả về toàn bộ số liệu của trang Tổng quan
 * (KPI, doanh thu theo tháng, cơ cấu thanh toán, đơn gần đây, khách hàng) thay vì client gọi nhiều API lẻ.
 *
 * Quy ước:
 *  - Doanh thu = đơn KHÔNG bị hủy và đã thanh toán (COD chỉ "paid" khi giao thành công).
 *  - KPI tính trong 30 ngày gần nhất, so với 30 ngày liền trước.
 *  - Mọi mốc ngày/tháng tính theo giờ Việt Nam (UTC+7, không có giờ mùa hè).
 */

const TZ = "Asia/Ho_Chi_Minh";
const TZ_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const SALES_MONTHS = 12;
const CUSTOMER_MONTHS = 6;
const SPARK_DAYS = 7;
const WINDOW_DAYS = 30;
const RECENT_ORDERS_LIMIT = 5;

const ONLINE_METHODS = ["vnpay", "bank_transfer"];

/* ---------- Helpers thời gian (giờ Việt Nam) ---------- */

const toVn = (date) => new Date(date.getTime() + TZ_OFFSET_MS);
const fromVn = (vnDate) => new Date(vnDate.getTime() - TZ_OFFSET_MS);

const startOfDay = (date) => {
  const v = toVn(date);
  return fromVn(new Date(Date.UTC(v.getUTCFullYear(), v.getUTCMonth(), v.getUTCDate())));
};

/** Đầu tháng của `date` lệch `offset` tháng (offset âm = tháng trước) */
const startOfMonth = (date, offset = 0) => {
  const v = toVn(date);
  return fromVn(new Date(Date.UTC(v.getUTCFullYear(), v.getUTCMonth() + offset, 1)));
};

const pad = (n) => String(n).padStart(2, "0");
const monthKey = (date) => {
  const v = toVn(date);
  return `${v.getUTCFullYear()}-${pad(v.getUTCMonth() + 1)}`;
};
const dayKey = (date) => `${monthKey(date)}-${pad(toVn(date).getUTCDate())}`;
const monthLabel = (date) => `T${toVn(date).getUTCMonth() + 1}`;

/* ---------- Helpers số liệu ---------- */

const percentChange = (current, previous) => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
};

const safeDivide = (a, b) => (b > 0 ? Math.round(a / b) : 0);

const isPaid = { $eq: ["$paymentStatus", "paid"] };
const monthExpr = { $dateToString: { format: "%Y-%m", date: "$createdAt", timezone: TZ } };
const dayExpr = { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: TZ } };

/* ---------- Truy vấn ---------- */

/** Đơn hàng: doanh thu theo tháng + theo ngày + 2 cửa sổ 30 ngày, gộp trong 1 pipeline ($facet) */
const aggregateOrders = ({ firstMonth, firstDay, currentStart, previousStart }) =>
  Order.aggregate([
    { $match: { createdAt: { $gte: firstMonth }, status: { $ne: "cancelled" } } },
    {
      $facet: {
        monthly: [
          { $match: { paymentStatus: "paid" } },
          {
            $group: {
              _id: { month: monthExpr, method: "$paymentMethod" },
              revenue: { $sum: "$total" },
            },
          },
        ],
        daily: [
          { $match: { createdAt: { $gte: firstDay } } },
          {
            $group: {
              _id: dayExpr,
              orders: { $sum: 1 },
              paidOrders: { $sum: { $cond: [isPaid, 1, 0] } },
              revenue: { $sum: { $cond: [isPaid, "$total", 0] } },
            },
          },
        ],
        windows: [
          { $match: { createdAt: { $gte: previousStart } } },
          {
            $group: {
              _id: { $cond: [{ $gte: ["$createdAt", currentStart] }, "current", "previous"] },
              orders: { $sum: 1 },
              paidOrders: { $sum: { $cond: [isPaid, 1, 0] } },
              revenue: { $sum: { $cond: [isPaid, "$total", 0] } },
            },
          },
        ],
      },
    },
  ]);

/** Khách hàng mới đăng ký: 2 cửa sổ 30 ngày + theo ngày */
const aggregateNewUsers = ({ firstDay, currentStart, previousStart }) =>
  User.aggregate([
    { $match: { role: "user", createdAt: { $gte: previousStart } } },
    {
      $facet: {
        daily: [
          { $match: { createdAt: { $gte: firstDay } } },
          { $group: { _id: dayExpr, count: { $sum: 1 } } },
        ],
        windows: [
          {
            $group: {
              _id: { $cond: [{ $gte: ["$createdAt", currentStart] }, "current", "previous"] },
              count: { $sum: 1 },
            },
          },
        ],
      },
    },
  ]);

const getRecentOrders = async () => {
  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .limit(RECENT_ORDERS_LIMIT)
    .select("code items total status createdAt")
    .lean();

  return orders.map((order) => {
    const [first, ...rest] = order.items;
    return {
      id: String(order._id),
      code: order.code,
      product: rest.length ? `${first.name} +${rest.length} sản phẩm khác` : first.name,
      image: first.image ?? null,
      date: order.createdAt,
      price: order.total,
      status: order.status,
    };
  });
};

/**
 * Khách quen / khách mới theo tháng (người mua trong tháng, không tính đơn hủy):
 *  - Khách mới  = tháng đó là tháng đặt đơn đầu tiên của họ
 *  - Khách quen = đã có đơn từ tháng trước đó
 */
const getCustomerSeries = async (months) => {
  const windowStart = months[0];

  const buyers = await Order.aggregate([
    { $match: { status: { $ne: "cancelled" }, createdAt: { $gte: windowStart } } },
    { $group: { _id: "$user", months: { $addToSet: monthExpr } } },
  ]);

  const boughtBefore = new Set(
    (
      await Order.distinct("user", {
        user: { $in: buyers.map((b) => b._id) },
        status: { $ne: "cancelled" },
        createdAt: { $lt: windowStart },
      })
    ).map(String),
  );

  const counts = new Map(months.map((m) => [monthKey(m), { loyal: 0, fresh: 0 }]));

  for (const buyer of buyers) {
    const sorted = [...buyer.months].sort();
    sorted.forEach((month, index) => {
      const bucket = counts.get(month);
      if (!bucket) return;
      const isFirstEver = index === 0 && !boughtBefore.has(String(buyer._id));
      if (isFirstEver) bucket.fresh += 1;
      else bucket.loyal += 1;
    });
  }

  return months.map((m) => ({ label: monthLabel(m), ...counts.get(monthKey(m)) }));
};

/* ---------- Dựng dữ liệu trả về ---------- */

const buildSales = (months, monthlyRows) => {
  const byMonth = new Map(months.map((m) => [monthKey(m), { online: 0, cod: 0 }]));
  const byMethod = { vnpay: 0, bank_transfer: 0, cod: 0 };

  for (const { _id, revenue } of monthlyRows) {
    const bucket = byMonth.get(_id.month);
    if (!bucket) continue;
    bucket[ONLINE_METHODS.includes(_id.method) ? "online" : "cod"] += revenue;
    byMethod[_id.method] += revenue;
  }

  const sales = months.map((m) => ({ label: monthLabel(m), ...byMonth.get(monthKey(m)) }));

  const total = byMethod.vnpay + byMethod.bank_transfer + byMethod.cod;
  const distribution = { vnpay: 0, bank_transfer: 0, cod: 0 };
  if (total > 0) {
    distribution.vnpay = Math.round((byMethod.vnpay / total) * 100);
    distribution.bank_transfer = Math.round((byMethod.bank_transfer / total) * 100);
    distribution.cod = Math.max(100 - distribution.vnpay - distribution.bank_transfer, 0);
  }

  return { sales, distribution };
};

const pickWindow = (rows, id) => rows.find((row) => row._id === id) ?? {};

export const getDashboardStats = async () => {
  const now = new Date();
  const today = startOfDay(now);

  const months = Array.from({ length: SALES_MONTHS }, (_, i) =>
    startOfMonth(now, i - (SALES_MONTHS - 1)),
  );
  const customerMonths = months.slice(-CUSTOMER_MONTHS);
  const days = Array.from(
    { length: SPARK_DAYS },
    (_, i) => new Date(today.getTime() - (SPARK_DAYS - 1 - i) * DAY_MS),
  );

  const range = {
    firstMonth: months[0],
    firstDay: days[0],
    currentStart: new Date(now.getTime() - WINDOW_DAYS * DAY_MS),
    previousStart: new Date(now.getTime() - 2 * WINDOW_DAYS * DAY_MS),
  };

  // Các truy vấn độc lập chạy song song; client vẫn chỉ gọi 1 request
  const [[orderFacets], [userFacets], recentOrders, customers] = await Promise.all([
    aggregateOrders(range),
    aggregateNewUsers(range),
    getRecentOrders(),
    getCustomerSeries(customerMonths),
  ]);

  const orderCurrent = pickWindow(orderFacets.windows, "current");
  const orderPrevious = pickWindow(orderFacets.windows, "previous");
  const userCurrent = pickWindow(userFacets.windows, "current");
  const userPrevious = pickWindow(userFacets.windows, "previous");

  const dailyOrders = new Map(orderFacets.daily.map((row) => [row._id, row]));
  const dailyUsers = new Map(userFacets.daily.map((row) => [row._id, row]));
  const series = (pick) => days.map((d) => pick(dayKey(d)));

  const current = {
    orders: orderCurrent.orders ?? 0,
    revenue: orderCurrent.revenue ?? 0,
    customers: userCurrent.count ?? 0,
    average: safeDivide(orderCurrent.revenue ?? 0, orderCurrent.paidOrders ?? 0),
  };
  const previous = {
    orders: orderPrevious.orders ?? 0,
    revenue: orderPrevious.revenue ?? 0,
    customers: userPrevious.count ?? 0,
    average: safeDivide(orderPrevious.revenue ?? 0, orderPrevious.paidOrders ?? 0),
  };

  const kpis = [
    {
      id: "orders",
      label: "Đơn hàng (30 ngày)",
      value: current.orders,
      format: "number",
      change: percentChange(current.orders, previous.orders),
      series: series((k) => dailyOrders.get(k)?.orders ?? 0),
      tone: "primary",
    },
    {
      id: "sales",
      label: "Doanh thu (30 ngày)",
      value: current.revenue,
      format: "currency",
      change: percentChange(current.revenue, previous.revenue),
      series: series((k) => dailyOrders.get(k)?.revenue ?? 0),
      tone: "secondary",
    },
    {
      id: "customers",
      label: "Khách mới (30 ngày)",
      value: current.customers,
      format: "number",
      change: percentChange(current.customers, previous.customers),
      series: series((k) => dailyUsers.get(k)?.count ?? 0),
      tone: "warning",
    },
    {
      id: "averageOrder",
      label: "Giá trị TB / đơn",
      value: current.average,
      format: "currency",
      change: percentChange(current.average, previous.average),
      series: series((k) => {
        const row = dailyOrders.get(k);
        return safeDivide(row?.revenue ?? 0, row?.paidOrders ?? 0);
      }),
      tone: "danger",
    },
  ];

  const { sales, distribution } = buildSales(months, orderFacets.monthly);

  return {
    generatedAt: now.toISOString(),
    kpis,
    sales,
    distribution,
    recentOrders,
    customers,
  };
};
