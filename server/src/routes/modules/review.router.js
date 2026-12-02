import express from "express";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { validateObjectId } from "../../middlewares/paramId.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  createReviewSchema,
  listReviewQuerySchema,
  updateReviewSchema,
} from "../../validators/review.validator.js";

import {
  createReviewController,
  deleteReviewController,
  getProductReviewsController,
  updateReviewController,
} from "../../controllers/review.controller.js";

/** /api/products/:slug/reviews - xem công khai, viết đánh giá cần đăng nhập */
export const productReviewRouter = express.Router({ mergeParams: true });

productReviewRouter
  .get("/", validate(listReviewQuerySchema, "query"), getProductReviewsController)
  .post("/", authenticate, validate(createReviewSchema), createReviewController);

/** /api/reviews/:id - sửa/xóa đánh giá (chủ đánh giá; admin được xóa) */
export const reviewRouter = express.Router();

reviewRouter
  .put(
    "/:id",
    authenticate,
    validateObjectId(),
    validate(updateReviewSchema),
    updateReviewController,
  )
  .delete("/:id", authenticate, validateObjectId(), deleteReviewController);
