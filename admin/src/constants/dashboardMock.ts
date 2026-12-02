import type { DashboardStats, MonthlySales } from "@/types/dashboard";

/**
 * DỮ LIỆU MẪU cho trang Tổng quan.
 * Server chưa có API thống kê cho admin; khi có (xem ADMIN_ENDPOINTS.dashboardStats),
 * chỉ cần đổi `dashboardApi.getStats` sang gọi API thật – cấu trúc trả về đã khớp `DashboardStats`.
 */
const M = 1_000_000;

const sales: MonthlySales[] = [
  { label: "T1", online: 22 * M, offline: 7 * M },
  { label: "T2", online: 19 * M, offline: 5 * M },
  { label: "T3", online: 26 * M, offline: 8 * M },
  { label: "T4", online: 23 * M, offline: 8 * M },
  { label: "T5", online: 21 * M, offline: 9.5 * M },
  { label: "T6", online: 24.5 * M, offline: 6 * M },
  { label: "T7", online: 23 * M, offline: 5 * M },
  { label: "T8", online: 17 * M, offline: 4 * M },
  { label: "T9", online: 19.5 * M, offline: 5 * M },
  { label: "T10", online: 19 * M, offline: 6 * M },
  { label: "T11", online: 24.5 * M, offline: 8 * M },
  { label: "T12", online: 26 * M, offline: 3 * M },
];

const totalSales = sales.reduce((sum, m) => sum + m.online + m.offline, 0);

export const dashboardMock: DashboardStats = {
  kpis: [
    {
      id: "orders",
      label: "Tổng đơn hàng",
      value: 947,
      format: "number",
      change: 5,
      series: [12, 18, 15, 22, 19, 26, 24, 31],
      tone: "primary",
    },
    {
      id: "sales",
      label: "Tổng doanh thu",
      value: totalSales,
      format: "currency",
      change: 3,
      series: [14, 20, 12, 22, 18, 28, 21, 30],
      tone: "secondary",
    },
    {
      id: "sessions",
      label: "Lượt truy cập",
      value: 54778,
      format: "number",
      change: 2,
      series: [20, 22, 21, 24, 22, 25, 24, 27],
      tone: "warning",
    },
    {
      id: "averageOrder",
      label: "Giá trị TB / đơn",
      value: 299_900,
      format: "currency",
      change: -1,
      series: [26, 22, 25, 20, 24, 21, 23, 19],
      tone: "danger",
    },
  ],
  sales,
  distribution: { online: 68, offline: 24, returns: 8 },
  recentOrders: [
    {
      id: "o1",
      product: "Tai nghe JBL Tune 770NC",
      date: "2026-11-19",
      price: 2_490_000,
      status: "shipping",
    },
    {
      id: "o2",
      product: "Điện thoại Samsung Galaxy S24",
      date: "2026-11-19",
      price: 18_990_000,
      status: "received",
    },
    {
      id: "o3",
      product: "Laptop Asus Zenbook 14",
      date: "2026-11-18",
      price: 24_990_000,
      status: "received",
    },
  ],
  customers: [
    { label: "T1", loyal: 2200, fresh: 300 },
    { label: "T2", loyal: 1450, fresh: 2350 },
    { label: "T3", loyal: 2650, fresh: 1500 },
    { label: "T4", loyal: 1500, fresh: 1050 },
    { label: "T5", loyal: 2450, fresh: 1750 },
    { label: "T6", loyal: 2700, fresh: 1250 },
  ],
};
