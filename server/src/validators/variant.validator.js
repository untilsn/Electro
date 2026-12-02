import Joi from "joi";
import {
  discountField,
  objectId,
  priceField,
  stockField,
} from "./common.validator.js";

const SKU_REGEX = /^[A-Z0-9][A-Z0-9-]*$/;
// Tên lựa chọn hiển thị được ("Màu sắc"), nhưng không có "." / "$" (không hợp lệ làm key MongoDB)
const OPTION_KEY_REGEX = /^[^.$\s][^.$]{0,29}$/;
const FORBIDDEN_KEYS = ["__proto__", "constructor", "prototype"];
const MAX_OPTIONS = 3;

// attributes rỗng {} = variant mặc định (sản phẩm không có phân loại)
const attributesField = Joi.object()
  .pattern(
    Joi.string(),
    Joi.string().trim().min(1).max(50).messages({
      "string.empty": "Giá trị lựa chọn không được để trống",
      "string.max": "Giá trị lựa chọn không được quá 50 ký tự",
      "string.base": "Giá trị lựa chọn phải là chuỗi",
    }),
  )
  .max(MAX_OPTIONS)
  .custom((value, helpers) => {
    const bad = Object.keys(value).find(
      (key) => !OPTION_KEY_REGEX.test(key) || FORBIDDEN_KEYS.includes(key),
    );
    return bad
      ? helpers.message(`Tên lựa chọn "${bad}" không hợp lệ (tối đa 30 ký tự, không chứa dấu . hoặc $)`)
      : value;
  })
  .messages({
    "object.max": `Variant chỉ được tối đa ${MAX_OPTIONS} lựa chọn`,
    "object.base": "attributes phải là một object",
  });

const baseFields = {
  sku: Joi.string().trim().uppercase().max(80).pattern(SKU_REGEX).messages({
    "string.pattern.base": "SKU chỉ gồm chữ in hoa, số và dấu gạch ngang",
  }),
  attributes: attributesField,
  price: priceField,
  discountPercent: discountField,
  stock: stockField,
  image: Joi.string().trim().uri().allow("", null).messages({
    "string.uri": "Ảnh phải là URL hợp lệ",
  }),
  isActive: Joi.boolean(),
};

const options = { stripUnknown: true };

/** Dữ liệu 1 variant khi tạo (dùng cho POST variant và cho mảng `variants` khi tạo sản phẩm). */
export const variantInputSchema = Joi.object({
  ...baseFields,
  attributes: attributesField.default({}),
  price: priceField.required().messages({ "any.required": "Giá là bắt buộc" }),
  discountPercent: discountField.default(0),
  stock: stockField.default(0),
}).prefs(options);

export const createVariantSchema = variantInputSchema;

export const updateVariantSchema = Joi.object(baseFields)
  .min(1)
  .messages({ "object.min": "Cần ít nhất một trường để cập nhật" })
  .prefs(options);

export const variantDiscountSchema = Joi.object({
  discountPercent: discountField.required().messages({
    "any.required": "discountPercent là bắt buộc",
  }),
}).prefs(options);

// variantIds bỏ trống = áp dụng cho tất cả variant của sản phẩm
export const bulkDiscountSchema = Joi.object({
  discountPercent: discountField.required().messages({
    "any.required": "discountPercent là bắt buộc",
  }),
  variantIds: Joi.array().items(objectId).unique().min(1),
}).prefs(options);
