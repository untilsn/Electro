import Joi from "joi";
import { MAX_CART_LINES, MAX_ITEM_QUANTITY } from "../models/cart.model.js";
import { objectId } from "./common.validator.js";

const quantity = Joi.number()
  .integer()
  .min(1)
  .max(MAX_ITEM_QUANTITY)
  .messages({
    "number.base": "Số lượng phải là số",
    "number.integer": "Số lượng phải là số nguyên",
    "number.min": "Số lượng tối thiểu là 1",
    "number.max": `Mỗi sản phẩm được mua tối đa ${MAX_ITEM_QUANTITY} cái`,
  });

// Bỏ field lạ thay vì báo lỗi
const options = { stripUnknown: true };

/**
 * Chỉ định sản phẩm cần thêm: variantId (chọn đúng phân loại) HOẶC productId
 * (dùng khi người mua chưa chọn phân loại, vd nút thêm nhanh ở thẻ sản phẩm / wishlist).
 */
const cartEntry = Joi.object({
  variantId: objectId,
  productId: objectId,
  quantity: quantity.default(1),
})
  .xor("variantId", "productId")
  .messages({
    "object.missing": "Cần chỉ định phân loại (variantId) hoặc sản phẩm (productId)",
    "object.xor": "Chỉ gửi variantId hoặc productId, không gửi cả hai",
  });

export const addCartItemSchema = cartEntry.prefs(options);

export const addCartItemsSchema = Joi.object({
  items: Joi.array().items(cartEntry).min(1).max(MAX_CART_LINES).required().messages({
    "array.min": "Danh sách sản phẩm không được để trống",
    "array.max": `Chỉ thêm được tối đa ${MAX_CART_LINES} sản phẩm mỗi lần`,
    "any.required": "Danh sách sản phẩm là bắt buộc",
  }),
}).prefs(options);

export const updateCartItemSchema = Joi.object({
  quantity: quantity.required().messages({ "any.required": "Số lượng là bắt buộc" }),
}).prefs(options);

export const applyCouponSchema = Joi.object({
  code: Joi.string().trim().uppercase().min(3).max(30).required().messages({
    "string.empty": "Vui lòng nhập mã giảm giá",
    "string.min": "Mã giảm giá phải có ít nhất 3 ký tự",
    "string.max": "Mã giảm giá không được quá 30 ký tự",
    "any.required": "Vui lòng nhập mã giảm giá",
  }),
}).prefs(options);
