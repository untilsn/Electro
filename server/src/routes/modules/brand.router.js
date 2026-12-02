import express from "express";
import {
  authenticate,
  authorize,
} from "../../middlewares/auth.middleware.js";
import { uploadSingleImage } from "../../middlewares/upload.middleware.js";
import { validateObjectId } from "../../middlewares/paramId.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  adminListBrandQuerySchema,
  createBrandSchema,
  updateBrandSchema,
  updateBrandStatusSchema,
} from "../../validators/brand.validator.js";

import {
  createBrandController,
  deleteBrandController,
  getAdminBrandsController,
  getBrandByIdController,
  getPublicBrandBySlugController,
  getPublicBrandsController,
  updateBrandController,
  updateBrandLogoController,
  updateBrandStatusController,
} from "../../controllers/brand.controller.js";

/** Client: /api/brands - ai cũng xem được */
export const brandRouter = express.Router();

brandRouter
  .get("/", getPublicBrandsController)
  .get("/:slug", getPublicBrandBySlugController);

/** Admin: /api/admin/brands - phải đăng nhập bằng tài khoản admin */
export const adminBrandRouter = express.Router();

adminBrandRouter.use(authenticate, authorize("admin"));

adminBrandRouter
  .get(
    "/",
    validate(adminListBrandQuerySchema, "query"),
    getAdminBrandsController,
  )
  .get("/:id", validateObjectId(), getBrandByIdController)
  .post("/", validate(createBrandSchema), createBrandController)
  .put(
    "/:id",
    validateObjectId(),
    validate(updateBrandSchema),
    updateBrandController,
  )
  .put(
    "/:id/logo",
    validateObjectId(),
    uploadSingleImage("logo"),
    updateBrandLogoController,
  )
  .patch(
    "/:id/status",
    validateObjectId(),
    validate(updateBrandStatusSchema),
    updateBrandStatusController,
  )
  .delete("/:id", validateObjectId(), deleteBrandController);
