import Joi from "joi";

export const objectId = Joi.string()
  .hex()
  .length(24)
  .messages({
    "string.hex": "ID không hợp lệ",
    "string.length": "ID không hợp lệ",
  });

export const priceField = Joi.number().integer().min(1000).max(1_000_000_000).messages({
  "number.base": "Giá phải là số",
  "number.integer": "Giá phải là số nguyên (VND)",
  "number.min": "Giá không được nhỏ hơn 1.000đ",
  "number.max": "Giá quá lớn",
});

export const discountField = Joi.number().integer().min(0).max(90).messages({
  "number.base": "Phần trăm giảm giá phải là số",
  "number.integer": "Phần trăm giảm giá phải là số nguyên",
  "number.min": "Phần trăm giảm giá không được nhỏ hơn 0",
  "number.max": "Phần trăm giảm giá không được quá 90",
});

export const stockField = Joi.number().integer().min(0).max(1_000_000).messages({
  "number.base": "Tồn kho phải là số",
  "number.integer": "Tồn kho phải là số nguyên",
  "number.min": "Tồn kho không được âm",
});
