import crypto from "node:crypto";
import mongoose from "mongoose";
import config from "../config/env.config.js";
import Order from "../models/order.model.js";
import AppError from "../utils/error.util.js";

/*
VNPay (vnp_Version 2.1.0): chuyển khách sang trang thanh toán của VNPay bằng một URL có chữ ký HMAC-SHA512.
Mọi kết quả (Return URL, IPN) đều phải kiểm tra lại chữ ký + số tiền trước khi tin.

vnp_TxnRef = <id đơn 24 ký tự><thời điểm tạo>: mỗi lần bấm thanh toán là một mã mới (VNPay không cho dùng
lại mã đã giao dịch, nên khách thanh toán lại sau khi lỗi vẫn được), và luôn suy ngược được ra đơn hàng.
*/

const VNPAY_VERSION = "2.1.0";
const ORDER_ID_LENGTH = 24;
const PAYMENT_WINDOW_MINUTES = 15; // quá hạn này VNPay tự từ chối giao dịch

/** Giờ Việt Nam (GMT+7) dạng yyyyMMddHHmmss, đúng định dạng VNPay yêu cầu */
const toVnpayDate = (date) =>
  new Date(date.getTime() + 7 * 60 * 60 * 1000)
    .toISOString()
    .replace(/\D/g, "")
    .slice(0, 14);

/** Chuỗi để ký: tham số sắp xếp theo tên, mã hóa URL (khoảng trắng thành "+"), nối bằng "&" */
const buildSignData = (params) =>
  Object.keys(params)
    .filter((key) => params[key] !== undefined && params[key] !== null)
    .sort()
    .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key]).replace(/%20/g, "+")}`)
    .join("&");

const sign = (signData) =>
  crypto
    .createHmac("sha512", config.VNPAY_HASH_SECRET)
    .update(Buffer.from(signData, "utf-8"))
    .digest("hex");

const ensureConfigured = () => {
  if (!config.VNPAY_TMN_CODE || !config.VNPAY_HASH_SECRET) {
    throw new AppError(503, "Thanh toán VNPay chưa được cấu hình.");
  }
};

/** Chữ ký trong dữ liệu VNPay gửi về (query của Return URL / IPN) có đúng không */
export const verifyVnpaySignature = (query) => {
  ensureConfigured();

  const { vnp_SecureHash: receivedHash, vnp_SecureHashType: _type, ...params } = query;
  if (typeof receivedHash !== "string") return false;

  const expected = Buffer.from(sign(buildSignData(params)));
  const received = Buffer.from(receivedHash.toLowerCase());

  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
};

/**
 * URL thanh toán cho một đơn của khách: đơn phải thuộc khách, chọn VNPay, còn chờ thanh toán.
 * Gọi được nhiều lần (thanh toán lại khi khách bỏ giữa chừng / thanh toán lỗi).
 */
export const createVnpayPaymentUrl = async (userId, orderId, ipAddress) => {
  ensureConfigured();

  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) throw new AppError(404, "Không tìm thấy đơn hàng.");
  if (order.paymentMethod !== "vnpay") throw new AppError(400, "Đơn hàng này không thanh toán qua VNPay.");
  if (order.paymentStatus === "paid") throw new AppError(409, "Đơn hàng đã được thanh toán.");
  if (order.status !== "pending") throw new AppError(409, "Đơn hàng không còn ở trạng thái chờ thanh toán.");

  const now = new Date();
  const params = {
    vnp_Version: VNPAY_VERSION,
    vnp_Command: "pay",
    vnp_TmnCode: config.VNPAY_TMN_CODE,
    vnp_Amount: order.total * 100, // VNPay nhận số tiền nhân 100
    vnp_CurrCode: "VND",
    vnp_TxnRef: `${order._id}${now.getTime()}`,
    vnp_OrderInfo: `Thanh toan don hang ${order.code}`, // không dấu, không ký tự đặc biệt
    vnp_OrderType: "other",
    vnp_Locale: "vn",
    vnp_ReturnUrl: config.VNPAY_RETURN_URL,
    vnp_IpAddr: ipAddress,
    vnp_CreateDate: toVnpayDate(now),
    vnp_ExpireDate: toVnpayDate(new Date(now.getTime() + PAYMENT_WINDOW_MINUTES * 60 * 1000)),
  };

  const signData = buildSignData(params);
  return `${config.VNPAY_URL}?${signData}&vnp_SecureHash=${sign(signData)}`;
};

/**
 * Xử lý kết quả VNPay (dùng chung cho IPN và Return URL, gọi nhiều lần vẫn an toàn):
 * kiểm tra chữ ký -> tìm đơn -> kiểm tra số tiền -> đánh dấu đã thanh toán (đúng một lần).
 * `rspCode` / `message` là phản hồi chuẩn VNPay yêu cầu cho IPN.
 */
export const confirmVnpayPayment = async (query) => {
  if (!verifyVnpaySignature(query)) {
    return { rspCode: "97", message: "Invalid signature", paid: false };
  }

  const orderId = String(query.vnp_TxnRef ?? "").slice(0, ORDER_ID_LENGTH);
  const order = mongoose.isValidObjectId(orderId) ? await Order.findById(orderId) : null;
  if (!order) return { rspCode: "01", message: "Order not found", paid: false };

  if (Number(query.vnp_Amount) !== order.total * 100) {
    return { rspCode: "04", message: "Invalid amount", orderId, paid: false };
  }

  if (order.paymentStatus === "paid") {
    return { rspCode: "02", message: "Order already confirmed", orderId, paid: true };
  }

  const success = query.vnp_ResponseCode === "00" && query.vnp_TransactionStatus === "00";
  if (success) {
    // Điều kiện paymentStatus = unpaid: IPN và Return URL đến cùng lúc cũng chỉ ghi nhận một lần
    await Order.updateOne(
      { _id: order._id, paymentStatus: "unpaid" },
      {
        $set: {
          paymentStatus: "paid",
          paidAt: new Date(),
          vnpayTransactionNo: String(query.vnp_TransactionNo ?? ""),
        },
      },
    );
  }

  // Giao dịch thất bại (khách hủy, sai OTP, hết hạn...) vẫn là "đã nhận thông tin" với VNPay: đơn giữ nguyên chưa thanh toán
  return { rspCode: "00", message: "Confirm Success", orderId, paid: success };
};
