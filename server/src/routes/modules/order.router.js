import express from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware.js";
import { validateObjectId } from "../../middlewares/paramId.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  adminListOrderQuerySchema,
  cancelOrderSchema,
  createOrderSchema,
  listMyOrdersQuerySchema,
  updateOrderPaymentSchema,
  updateOrderStatusSchema,
} from "../../validators/order.validator.js";

import { createVnpayUrlController } from "../../controllers/payment.controller.js";
import {
  cancelMyOrderController,
  createOrderController,
  getAdminOrderController,
  getAdminOrdersController,
  getMyOrderController,
  getMyOrdersController,
  updateOrderPaymentController,
  updateOrderStatusController,
} from "../../controllers/order.controller.js";

/**
 * Client: /api/orders - đơn hàng của chính người đang đăng nhập
 *  - GET   /            danh sách (lọc theo status, phân trang)
 *  - POST  /            đặt hàng từ giỏ hàng
 *  - GET   /:id         chi tiết
 *  - PATCH /:id/cancel  hủy đơn (chỉ khi đơn còn "pending")
 *  - POST  /:id/vnpay-url  lấy link thanh toán VNPay cho đơn chưa thanh toán
 */
export const orderRouter = express.Router();

orderRouter.use(authenticate);

orderRouter
  .get("/", validate(listMyOrdersQuerySchema, "query"), getMyOrdersController)
  .post("/", validate(createOrderSchema), createOrderController)
  .get("/:id", validateObjectId("id"), getMyOrderController)
  .patch(
    "/:id/cancel",
    validateObjectId("id"),
    validate(cancelOrderSchema),
    cancelMyOrderController,
  )
  .post("/:id/vnpay-url", validateObjectId("id"), createVnpayUrlController);

/** Admin: /api/admin/orders - phải đăng nhập bằng tài khoản admin */
export const adminOrderRouter = express.Router();

adminOrderRouter.use(authenticate, authorize("admin"));

adminOrderRouter
  .get("/", validate(adminListOrderQuerySchema, "query"), getAdminOrdersController)
  .get("/:id", validateObjectId("id"), getAdminOrderController)
  .patch(
    "/:id/status",
    validateObjectId("id"),
    validate(updateOrderStatusSchema),
    updateOrderStatusController,
  )
  .patch(
    "/:id/payment",
    validateObjectId("id"),
    validate(updateOrderPaymentSchema),
    updateOrderPaymentController,
  );
