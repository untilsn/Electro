import express from "express";
import {
  authenticate,
  authorize,
} from "../../middlewares/auth.middleware.js";
import { uploadSingleImage } from "../../middlewares/upload.middleware.js";
import { validateObjectId } from "../../middlewares/paramId.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  adminListCategoryQuerySchema,
  createCategorySchema,
  updateCategorySchema,
  updateCategoryStatusSchema,
} from "../../validators/category.validator.js";

import {
  createCategoryController,
  deleteCategoryController,
  getAdminCategoriesController,
  getCategoryByIdController,
  getPublicCategoriesController,
  getPublicCategoryBySlugController,
  updateCategoryController,
  updateCategoryImageController,
  updateCategoryStatusController,
} from "../../controllers/category.controller.js";

/** Client: /api/categories - ai cũng xem được */
export const categoryRouter = express.Router();

categoryRouter
  .get("/", getPublicCategoriesController)
  .get("/:slug", getPublicCategoryBySlugController);

/** Admin: /api/admin/categories - phải đăng nhập bằng tài khoản admin */
export const adminCategoryRouter = express.Router();

adminCategoryRouter.use(authenticate, authorize("admin"));

adminCategoryRouter
  .get(
    "/",
    validate(adminListCategoryQuerySchema, "query"),
    getAdminCategoriesController,
  )
  .get("/:id", validateObjectId(), getCategoryByIdController)
  .post("/", validate(createCategorySchema), createCategoryController)
  .put(
    "/:id",
    validateObjectId(),
    validate(updateCategorySchema),
    updateCategoryController,
  )
  .put(
    "/:id/image",
    validateObjectId(),
    uploadSingleImage("image"),
    updateCategoryImageController,
  )
  .patch(
    "/:id/status",
    validateObjectId(),
    validate(updateCategoryStatusSchema),
    updateCategoryStatusController,
  )
  .delete("/:id", validateObjectId(), deleteCategoryController);
