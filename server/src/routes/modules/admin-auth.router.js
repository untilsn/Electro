import express from "express";
import {
  adminLoginController,
  adminLogoutController,
  adminRefreshController,
} from "../../controllers/admin-auth.controller.js";
import { adminLoginLimiter } from "../../middlewares/rateLimit.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { loginSchema } from "../../validators/auth.validator.js";

/**
 * Auth của admin: /api/admin/auth
 * Chỉ có đăng nhập – không đăng ký, quên mật khẩu hay đăng nhập Google.
 * Tài khoản admin được tạo bằng seed: `pnpm seed:admin`.
 */
export const adminAuthRouter = express.Router();

adminAuthRouter
  .post("/login", adminLoginLimiter, validate(loginSchema), adminLoginController)
  .post("/refresh-token", adminRefreshController)
  .post("/logout", adminLogoutController);
