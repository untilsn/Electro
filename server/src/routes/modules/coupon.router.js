import express from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware.js";
import { validateObjectId } from "../../middlewares/paramId.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  adminListCouponQuerySchema,
  createCouponSchema,
  updateCouponSchema,
  updateCouponStatusSchema,
} from "../../validators/coupon.validator.js";

import {
  collectCouponController,
  createCouponController,
  getAdminCouponsController,
  getCouponByIdController,
  getMyCouponIdsController,
  getMyCouponsController,
  getPublicCouponsController,
  updateCouponController,
  updateCouponStatusController,
} from "../../controllers/coupon.controller.js";

/**
 * Client: /api/coupons
 *  - GET  /            công khai: mã đang phát
 *  - GET  /me          ví mã của tôi        (đăng nhập)
 *  - GET  /me/ids      ID các mã tôi đã có  (đăng nhập)
 *  - POST /:id/collect nhận mã              (đăng nhập)
 * Các route "/me" phải khai báo trước "/:id".
 */
export const couponRouter = express.Router();

couponRouter
  .get("/", getPublicCouponsController)
  .get("/me", authenticate, getMyCouponsController)
  .get("/me/ids", authenticate, getMyCouponIdsController)
  .post("/:id/collect", authenticate, validateObjectId(), collectCouponController);

/** Admin: /api/admin/coupons - phải đăng nhập bằng tài khoản admin */
export const adminCouponRouter = express.Router();

adminCouponRouter.use(authenticate, authorize("admin"));

adminCouponRouter
  .get("/", validate(adminListCouponQuerySchema, "query"), getAdminCouponsController)
  .get("/:id", validateObjectId(), getCouponByIdController)
  .post("/", validate(createCouponSchema), createCouponController)
  .put("/:id", validateObjectId(), validate(updateCouponSchema), updateCouponController)
  .patch(
    "/:id/status",
    validateObjectId(),
    validate(updateCouponStatusSchema),
    updateCouponStatusController,
  );
