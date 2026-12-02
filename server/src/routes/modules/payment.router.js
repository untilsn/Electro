import express from "express";

import { vnpayIpnController, vnpayReturnController } from "../../controllers/payment.controller.js";

/**
 * /api/payments – các địa chỉ để VNPay gọi tới, KHÔNG đăng nhập (an toàn nhờ kiểm tra chữ ký trong controller)
 *  - GET /vnpay/return  khách được VNPay chuyển về sau khi thanh toán
 *  - GET /vnpay/ipn     VNPay báo kết quả server-to-server (cấu hình URL này trong trang quản trị merchant)
 */
export const paymentRouter = express.Router();

paymentRouter.get("/vnpay/return", vnpayReturnController).get("/vnpay/ipn", vnpayIpnController);
