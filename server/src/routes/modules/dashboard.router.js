import express from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware.js";
import { getDashboardStatsController } from "../../controllers/dashboard.controller.js";

/** Admin: /api/admin/dashboard - phải đăng nhập bằng tài khoản admin */
export const adminDashboardRouter = express.Router();

adminDashboardRouter.use(authenticate, authorize("admin"));

adminDashboardRouter.get("/stats", getDashboardStatsController);
