import config from "../config/env.config.js";
import { confirmVnpayPayment, createVnpayPaymentUrl } from "../services/vnpay.service.js";

/** ::1 / ::ffff:1.2.3.4 -> dạng IPv4 mà VNPay chấp nhận */
const getClientIp = (req) =>
  (req.ip ?? "").replace(/^::ffff:/, "").replace("::1", "127.0.0.1") || "127.0.0.1";

// POST /api/orders/:id/vnpay-url – khách (đã đăng nhập) lấy link sang trang thanh toán VNPay
export const createVnpayUrlController = async (req, res, next) => {
  try {
    const paymentUrl = await createVnpayPaymentUrl(req.user._id, req.params.id, getClientIp(req));

    return res.status(200).json({ success: true, data: { paymentUrl } });
  } catch (error) {
    next(error);
  }
};

// GET /api/payments/vnpay/return – VNPay đưa khách quay về; xác thực rồi chuyển tiếp sang trang kết quả của client
export const vnpayReturnController = async (req, res, next) => {
  try {
    const result = await confirmVnpayPayment(req.query);

    const target = result.orderId
      ? `${config.CLIENT_URL}/checkout/success/${result.orderId}?payment=${result.paid ? "success" : "failed"}`
      : `${config.CLIENT_URL}/profile/orders`;

    return res.redirect(target);
  } catch (error) {
    next(error);
  }
};

// GET /api/payments/vnpay/ipn – VNPay gọi server-to-server để báo kết quả (phải trả đúng JSON { RspCode, Message })
export const vnpayIpnController = async (req, res) => {
  try {
    const result = await confirmVnpayPayment(req.query);

    return res.status(200).json({ RspCode: result.rspCode, Message: result.message });
  } catch (error) {
    console.error("[vnpay] ipn error:", error);
    return res.status(200).json({ RspCode: "99", Message: "Unknown error" });
  }
};
