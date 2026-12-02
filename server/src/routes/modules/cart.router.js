import express from "express";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { validateObjectId } from "../../middlewares/paramId.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  addCartItemSchema,
  addCartItemsSchema,
  applyCouponSchema,
  updateCartItemSchema,
} from "../../validators/cart.validator.js";

import {
  addCartItemController,
  addCartItemsController,
  applyCouponController,
  clearCartController,
  getCartController,
  removeCartItemController,
  removeCouponController,
  updateCartItemController,
} from "../../controllers/cart.controller.js";

/** Client: /api/cart - giỏ hàng của chính người đang đăng nhập */
export const cartRouter = express.Router();

cartRouter.use(authenticate);

cartRouter
  .get("/", getCartController)
  .delete("/", clearCartController)
  .post("/items", validate(addCartItemSchema), addCartItemController)
  .post("/items/bulk", validate(addCartItemsSchema), addCartItemsController)
  .patch(
    "/items/:variantId",
    validateObjectId("variantId"),
    validate(updateCartItemSchema),
    updateCartItemController,
  )
  .delete("/items/:variantId", validateObjectId("variantId"), removeCartItemController)
  .put("/coupon", validate(applyCouponSchema), applyCouponController)
  .delete("/coupon", removeCouponController);
