import Cart from "../models/cart.model.js";
import Order, {
  computeShippingFee,
  ORDER_STATUSES,
  ORDER_TRANSITIONS,
  USER_CANCELLABLE_STATUSES,
} from "../models/order.model.js";
import ProductVariant from "../models/productVariant.model.js";
import AppError from "../utils/error.util.js";
import { getCart } from "./cart.service.js";
import { escapeRegex } from "../utils/mongo.util.js";
import { redeemCoupon, releaseCoupon } from "./coupon.service.js";

const CODE_RETRIES = 5;

/** "EL-" + yyMMdd + 4 chữ số ngẫu nhiên, vd EL-2611301234 */
const generateOrderCode = () => {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const rand = String(Math.floor(Math.random() * 10_000)).padStart(4, "0");
  return `EL-${yy}${mm}${dd}${rand}`;
};

const cartChanged = (message) => new AppError(409, message, { code: "CART_CHANGED" });

/**
 * Giữ hàng: trừ tồn kho từng dòng bằng một lệnh nguyên tử (chỉ trừ khi còn đủ).
 * Một dòng thất bại -> hoàn lại các dòng đã trừ rồi báo lỗi.
 */
const reserveStock = async (lines) => {
  const reserved = [];

  for (const line of lines) {
    const result = await ProductVariant.updateOne(
      { _id: line.variantId, isActive: true, stock: { $gte: line.quantity } },
      { $inc: { stock: -line.quantity } },
    );

    if (result.modifiedCount !== 1) {
      await releaseStock(reserved);
      throw cartChanged(`"${line.name}" không còn đủ hàng, vui lòng kiểm tra lại giỏ hàng.`);
    }
    reserved.push(line);
  }
};

const releaseStock = (lines) =>
  Promise.all(
    lines.map((line) =>
      ProductVariant.updateOne({ _id: line.variantId }, { $inc: { stock: line.quantity } }),
    ),
  );

const insertOrder = async (data) => {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await Order.create({ ...data, code: generateOrderCode() });
    } catch (error) {
      // Trùng mã đơn (hiếm): sinh mã khác
      if (error?.code === 11000 && attempt < CODE_RETRIES) continue;
      throw error;
    }
  }
};

/**
 * Tạo đơn từ GIỎ HÀNG hiện tại của người dùng. Giá, số lượng, mã giảm giá luôn lấy từ server
 * (client chỉ gửi địa chỉ, cách thanh toán và `expectedTotal` để phát hiện giá vừa đổi).
 * Sản phẩm hết hàng vẫn nằm lại trong giỏ, không được đặt.
 */
export const createOrder = async (userId, { shippingAddress, paymentMethod, note, expectedTotal }) => {
  const cart = await getCart(userId);

  // getCart đã tự điều chỉnh giỏ (gỡ sản phẩm ngừng bán, hạ số lượng, gỡ mã hết hiệu lực): báo để khách xem lại
  if (cart.notices.length > 0) throw cartChanged(cart.notices.join(" "));

  const lines = cart.items.filter((item) => !item.outOfStock);
  if (lines.length === 0) throw new AppError(400, "Giỏ hàng không có sản phẩm nào để đặt.");

  const shippingFee = computeShippingFee(cart.total);
  const total = cart.total + shippingFee;

  if (total !== expectedTotal) {
    throw cartChanged("Giá trong giỏ hàng vừa thay đổi, vui lòng kiểm tra lại đơn hàng.");
  }

  await reserveStock(lines);

  let order;
  try {
    order = await insertOrder({
      user: userId,
      items: lines.map((line) => ({
        product: line.productId,
        variant: line.variantId,
        name: line.name,
        slug: line.slug,
        image: line.image,
        sku: line.sku,
        attributes: line.attributes,
        price: line.price,
        salePrice: line.salePrice,
        quantity: line.quantity,
        lineTotal: line.lineTotal,
      })),
      shippingAddress,
      paymentMethod,
      note: note ?? "",
      subtotal: cart.subtotal,
      discount: cart.discount,
      shippingFee,
      total,
      couponCode: cart.coupon?.code ?? null,
    });
  } catch (error) {
    await releaseStock(lines);
    throw error;
  }

  if (cart.coupon) {
    try {
      await redeemCoupon({
        userId,
        code: cart.coupon.code,
        subtotal: cart.subtotal,
        orderId: order._id,
      });
    } catch (error) {
      // Mã vừa bị dùng / hết lượt giữa chừng: hủy đơn vừa tạo, trả hàng về kho
      await Order.deleteOne({ _id: order._id });
      await releaseStock(lines);
      throw error;
    }
  }

  // Dọn giỏ: bỏ các dòng đã đặt và gỡ mã (dòng hết hàng ở lại giỏ)
  await Cart.updateOne(
    { user: userId },
    {
      $pull: { items: { variant: { $in: lines.map((line) => line.variantId) } } },
      $set: { couponCode: null },
    },
  );

  return order;
};

/** Chỉ đọc được đơn của chính mình; đơn người khác trả 404 như không tồn tại */
export const getMyOrder = async (userId, id) => {
  const order = await Order.findOne({ _id: id, user: userId });
  if (!order) throw new AppError(404, "Không tìm thấy đơn hàng.");
  return order;
};

/* =========================================================
   Đơn của tôi: danh sách, hủy
   ========================================================= */

/** Số đơn theo từng trạng thái (+ all) của một bộ lọc nền, để hiện số trên các tab */
const countByStatus = async (baseFilter) => {
  const rows = await Order.aggregate([
    { $match: baseFilter },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const summary = Object.fromEntries(ORDER_STATUSES.map((status) => [status, 0]));
  for (const { _id, count } of rows) summary[_id] = count;
  summary.all = Object.values(summary).reduce((sum, value) => sum + value, 0);
  return summary;
};

export const getMyOrders = async (userId, { page, limit, status }) => {
  const filter = { user: userId, ...(status && { status }) };

  const [items, total, summary] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Order.countDocuments(filter),
    countByStatus({ user: userId }),
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    summary,
  };
};

const restock = (items) =>
  Promise.all(
    items.map((item) =>
      ProductVariant.updateOne({ _id: item.variant }, { $inc: { stock: item.quantity } }),
    ),
  );

/**
 * Hủy đơn: chuyển trạng thái bằng MỘT lệnh có điều kiện (chỉ khi đơn còn ở trạng thái cho phép hủy)
 * nên bấm đúp / hai người cùng hủy cũng chỉ hoàn kho và hoàn mã một lần.
 */
const cancelOrderDocument = async (id, { allowedFrom, by, reason, userId, extraFilter = {} }) => {
  const now = new Date();

  const order = await Order.findOneAndUpdate(
    { _id: id, status: { $in: allowedFrom }, ...(userId && { user: userId }), ...extraFilter },
    {
      $set: { status: "cancelled", cancelledAt: now, cancelledBy: by, cancelReason: reason ?? "" },
      $push: { statusHistory: { status: "cancelled", at: now } },
    },
    { returnDocument: "after" },
  );

  if (!order) return null;

  await restock(order.items);
  if (order.couponCode) {
    await releaseCoupon({ userId: order.user, code: order.couponCode, orderId: order._id });
  }
  return order;
};

export const cancelMyOrder = async (userId, id, reason) => {
  const cancelled = await cancelOrderDocument(id, {
    allowedFrom: USER_CANCELLABLE_STATUSES,
    by: "user",
    reason,
    userId,
    // Đơn đã trả tiền qua VNPay: khách không tự hủy được vì cần hoàn tiền (cửa hàng xử lý)
    extraFilter: { $nor: [{ paymentMethod: "vnpay", paymentStatus: "paid" }] },
  });
  if (cancelled) return cancelled;

  // Không hủy được: báo đúng lý do (không có đơn / đơn đã được xử lý)
  const order = await getMyOrder(userId, id);
  if (order.status === "pending" && order.paymentMethod === "vnpay" && order.paymentStatus === "paid") {
    throw new AppError(
      409,
      "Đơn hàng đã được thanh toán online nên không thể tự hủy. Vui lòng liên hệ cửa hàng để được hoàn tiền.",
    );
  }
  throw new AppError(
    409,
    order.status === "cancelled"
      ? "Đơn hàng đã được hủy trước đó."
      : "Đơn hàng đã được cửa hàng xử lý nên không thể tự hủy. Vui lòng liên hệ cửa hàng để được hỗ trợ.",
  );
};

/* =========================================================
   Admin
   ========================================================= */

export const getAdminOrders = async ({
  page,
  limit,
  search,
  status,
  paymentStatus,
  sortBy = "createdAt",
  sortOrder = "desc",
}) => {
  const filter = {};
  if (status) filter.status = status;
  if (paymentStatus) filter.paymentStatus = paymentStatus;
  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [
      { code: regex },
      { "shippingAddress.name": regex },
      { "shippingAddress.phone": regex },
    ];
  }

  const direction = sortOrder === "asc" ? 1 : -1;
  const sort = { [sortBy]: direction, ...(sortBy !== "createdAt" && { createdAt: -1 }) };

  // Số liệu các tab theo từ khóa tìm kiếm nhưng không theo tab đang chọn
  const { status: _status, paymentStatus: _payment, ...searchOnly } = filter;

  const [items, total, summary] = await Promise.all([
    Order.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user", "name email phone"),
    Order.countDocuments(filter),
    countByStatus(searchOnly),
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    summary,
  };
};

export const getAdminOrderById = async (id) => {
  const order = await Order.findById(id).populate("user", "name email phone");
  if (!order) throw new AppError(404, "Không tìm thấy đơn hàng.");
  return order;
};

export const updateOrderStatus = async (id, nextStatus) => {
  const order = await Order.findById(id);
  if (!order) throw new AppError(404, "Không tìm thấy đơn hàng.");

  if (!ORDER_TRANSITIONS[order.status].includes(nextStatus)) {
    throw new AppError(
      409,
      order.status === nextStatus
        ? "Đơn hàng đã ở trạng thái này."
        : "Không thể chuyển đơn hàng sang trạng thái này.",
    );
  }

  const conflict = () => new AppError(409, "Đơn hàng vừa được cập nhật bởi người khác, vui lòng tải lại.");

  if (nextStatus === "cancelled") {
    const cancelled = await cancelOrderDocument(id, {
      allowedFrom: [order.status],
      by: "admin",
      reason: "Cửa hàng hủy đơn",
    });
    if (!cancelled) throw conflict();
    return getAdminOrderById(id);
  }

  const now = new Date();
  const set = { status: nextStatus };
  // Giao thành công: đơn COD coi như đã thu tiền
  if (nextStatus === "delivered" && order.paymentMethod === "cod" && order.paymentStatus !== "paid") {
    set.paymentStatus = "paid";
    set.paidAt = now;
  }

  // Chỉ cập nhật khi đơn vẫn đang ở trạng thái vừa đọc (tránh hai admin đổi cùng lúc)
  const updated = await Order.findOneAndUpdate(
    { _id: id, status: order.status },
    { $set: set, $push: { statusHistory: { status: nextStatus, at: now } } },
  );
  if (!updated) throw conflict();

  return getAdminOrderById(id);
};

export const updateOrderPayment = async (id, paymentStatus) => {
  const order = await Order.findById(id);
  if (!order) throw new AppError(404, "Không tìm thấy đơn hàng.");
  if (order.status === "cancelled") {
    throw new AppError(409, "Đơn hàng đã hủy nên không thể đổi trạng thái thanh toán.");
  }

  order.paymentStatus = paymentStatus;
  order.paidAt = paymentStatus === "paid" ? new Date() : null;
  await order.save();

  return getAdminOrderById(id);
};
