import express from "express";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { validateObjectId } from "../../middlewares/paramId.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  addWishlistSchema,
  mergeWishlistSchema,
} from "../../validators/wishlist.validator.js";

import {
  addToWishlistController,
  clearWishlistController,
  getWishlistController,
  mergeWishlistController,
  removeFromWishlistController,
} from "../../controllers/wishlist.controller.js";

/** Client: /api/wishlist - danh sách yêu thích của chính người đang đăng nhập */
export const wishlistRouter = express.Router();

wishlistRouter.use(authenticate);

wishlistRouter
  .get("/", getWishlistController)
  .post("/", validate(addWishlistSchema), addToWishlistController)
  // Gộp nhiều mục một lần: đưa danh sách của khách lên tài khoản, hoặc hoàn tác "Xóa tất cả"
  .post("/merge", validate(mergeWishlistSchema), mergeWishlistController)
  .delete("/", clearWishlistController)
  .delete("/:productId", validateObjectId("productId"), removeFromWishlistController);
