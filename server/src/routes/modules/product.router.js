import express from "express";
import {
  authenticate,
  authorize,
} from "../../middlewares/auth.middleware.js";
import { validateObjectId } from "../../middlewares/paramId.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  adminListProductQuerySchema,
  createProductSchema,
  productFiltersQuerySchema,
  publicListProductQuerySchema,
  updateProductSchema,
  updateProductStatusSchema,
} from "../../validators/product.validator.js";
import {
  bulkDiscountSchema,
  createVariantSchema,
  updateVariantSchema,
  variantDiscountSchema,
} from "../../validators/variant.validator.js";

import {
  createProductController,
  deleteProductController,
  getAdminProductByIdController,
  getAdminProductsController,
  getProductFiltersController,
  getPublicProductBySlugController,
  getPublicProductsController,
  updateProductController,
  updateProductStatusController,
} from "../../controllers/product.controller.js";
import {
  createVariantController,
  deleteVariantController,
  getVariantsController,
  updateBulkDiscountController,
  updateVariantController,
  updateVariantDiscountController,
} from "../../controllers/variant.controller.js";

/** Client: /api/products - ai cũng xem được */
export const productRouter = express.Router();

productRouter
  .get(
    "/",
    validate(publicListProductQuerySchema, "query"),
    getPublicProductsController,
  )
  // Phải đứng trước "/:slug" để "filters" không bị hiểu là slug sản phẩm
  .get(
    "/filters",
    validate(productFiltersQuerySchema, "query"),
    getProductFiltersController,
  )
  .get("/:slug", getPublicProductBySlugController);

/** Variant của sản phẩm: /api/admin/products/:productId/variants */
const adminVariantRouter = express.Router({ mergeParams: true });

adminVariantRouter
  .get("/", getVariantsController)
  .post("/", validate(createVariantSchema), createVariantController)
  .patch("/discount", validate(bulkDiscountSchema), updateBulkDiscountController)
  .put(
    "/:variantId",
    validateObjectId("variantId"),
    validate(updateVariantSchema),
    updateVariantController,
  )
  .patch(
    "/:variantId/discount",
    validateObjectId("variantId"),
    validate(variantDiscountSchema),
    updateVariantDiscountController,
  )
  .delete("/:variantId", validateObjectId("variantId"), deleteVariantController);

/** Admin: /api/admin/products - phải đăng nhập bằng tài khoản admin */
export const adminProductRouter = express.Router();

adminProductRouter.use(authenticate, authorize("admin"));

adminProductRouter
  .get(
    "/",
    validate(adminListProductQuerySchema, "query"),
    getAdminProductsController,
  )
  .post("/", validate(createProductSchema), createProductController)
  .use("/:productId/variants", validateObjectId("productId"), adminVariantRouter)
  .get("/:id", validateObjectId(), getAdminProductByIdController)
  .put(
    "/:id",
    validateObjectId(),
    validate(updateProductSchema),
    updateProductController,
  )
  .patch(
    "/:id/status",
    validateObjectId(),
    validate(updateProductStatusSchema),
    updateProductStatusController,
  )
  .delete("/:id", validateObjectId(), deleteProductController);
