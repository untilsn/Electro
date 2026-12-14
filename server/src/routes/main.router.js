import express from "express";
import AppError from "../utils/error.util.js";
import authRouter from "./auth.router.js";
import { adminAuthRouter } from "./modules/admin-auth.router.js";
import { adminBlogRouter, blogRouter } from "./modules/blog.router.js";
import { adminBrandRouter, brandRouter } from "./modules/brand.router.js";
import { cartRouter } from "./modules/cart.router.js";
import chatbotRouter from "./modules/chatbot.router.js";
import {
  adminConversationRouter,
  conversationRouter,
} from "./modules/conversation.router.js";
import {
  adminCategoryRouter,
  categoryRouter,
} from "./modules/category.router.js";
import { adminCouponRouter, couponRouter } from "./modules/coupon.router.js";
import { adminDashboardRouter } from "./modules/dashboard.router.js";
import { adminProductRouter, productRouter } from "./modules/product.router.js";
import { adminOrderRouter, orderRouter } from "./modules/order.router.js";
import { paymentRouter } from "./modules/payment.router.js";
import { productReviewRouter, reviewRouter } from "./modules/review.router.js";
import { adminUserRouter, userRouter } from "./modules/user.router.js";
import { wishlistRouter } from "./modules/wishlist.router.js";

const mainRouter = express.Router();

mainRouter.use("/api/auth", authRouter);
mainRouter.use("/api/categories", categoryRouter);
mainRouter.use("/api/brands", brandRouter);
mainRouter.use("/api/products/:slug/reviews", productReviewRouter);
mainRouter.use("/api/products", productRouter);
mainRouter.use("/api/reviews", reviewRouter);
mainRouter.use("/api/wishlist", wishlistRouter);
mainRouter.use("/api/blogs", blogRouter);
mainRouter.use("/api/users", userRouter);
mainRouter.use("/api/cart", cartRouter);
mainRouter.use("/api/coupons", couponRouter);
mainRouter.use("/api/orders", orderRouter);
mainRouter.use("/api/payments", paymentRouter);
mainRouter.use("/api/conversations", conversationRouter);
mainRouter.use("/api/chatbot", chatbotRouter);
mainRouter.use("/api/admin/auth", adminAuthRouter);
mainRouter.use("/api/admin/categories", adminCategoryRouter);
mainRouter.use("/api/admin/brands", adminBrandRouter);
mainRouter.use("/api/admin/products", adminProductRouter);
mainRouter.use("/api/admin/blogs", adminBlogRouter);
mainRouter.use("/api/admin/coupons", adminCouponRouter);
mainRouter.use("/api/admin/orders", adminOrderRouter);
mainRouter.use("/api/admin/users", adminUserRouter);
mainRouter.use("/api/admin/conversations", adminConversationRouter);
mainRouter.use("/api/admin/dashboard", adminDashboardRouter);
// Render dùng route này để kiểm tra server còn sống (Health Check Path = /health)
mainRouter.get(["/health", "/api/health"], (req, res) =>
  res.status(200).json({ ok: true }),
);
mainRouter.use("", (req, res, next) => {
  next(
    new AppError(404, `Không tìm thấy route: ${req.method} ${req.originalUrl}`),
  );
});

export default mainRouter;
