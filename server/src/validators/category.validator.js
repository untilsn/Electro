import Joi from "joi";
import { ATTRIBUTE_TYPES } from "../models/category.model.js";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const KEY_REGEX = /^[a-z][a-z0-9_]*$/;

const rangeSchema = Joi.object({
  label: Joi.string().trim().max(50).allow("").empty("").messages({
    "string.max": "Nhãn khoảng không được quá 50 ký tự",
  }),
  min: Joi.number().min(0).messages({ "number.base": "min phải là số" }),
  max: Joi.number().min(0).messages({ "number.base": "max phải là số" }),
})
  .or("min", "max")
  .custom((value, helpers) =>
    value.min !== undefined && value.max !== undefined && value.min >= value.max
      ? helpers.message("min phải nhỏ hơn max")
      : value,
  )
  .messages({ "object.missing": "Mỗi khoảng cần có min hoặc max" });

const attributeSchema = Joi.object({
  name: Joi.string().trim().min(1).max(50).required().messages({
    "string.empty": "Tên thuộc tính không được để trống",
    "string.max": "Tên thuộc tính không được quá 50 ký tự",
    "any.required": "Tên thuộc tính là bắt buộc",
  }),

  key: Joi.string().trim().max(30).pattern(KEY_REGEX).required().messages({
    "string.empty": "Key thuộc tính không được để trống",
    "string.max": "Key thuộc tính không được quá 30 ký tự",
    "string.pattern.base":
      "Key chỉ gồm chữ thường, số, dấu gạch dưới và phải bắt đầu bằng chữ (vd: ram, screen_size)",
    "any.required": "Key thuộc tính là bắt buộc",
  }),

  type: Joi.string()
    .valid(...ATTRIBUTE_TYPES)
    .required()
    .messages({
      "any.only": `Kiểu thuộc tính phải là một trong: ${ATTRIBUTE_TYPES.join(", ")}`,
      "any.required": "Kiểu thuộc tính là bắt buộc",
    }),

  // select: bắt buộc có options; các kiểu khác: bỏ qua options nếu client gửi thừa
  options: Joi.when("type", {
    is: "select",
    then: Joi.array()
      .items(Joi.string().trim().min(1).max(50))
      .min(1)
      .unique()
      .required()
      .messages({
        "array.min": "Thuộc tính kiểu select phải có ít nhất 1 lựa chọn",
        "array.unique": "Các lựa chọn không được trùng nhau",
        "any.required": "Thuộc tính kiểu select phải có danh sách lựa chọn",
      }),
    otherwise: Joi.any().strip(),
  }),

  // number: có thể có đơn vị; các kiểu khác: bỏ qua
  unit: Joi.when("type", {
    is: "number",
    then: Joi.string().trim().max(20).allow("", null).empty(["", null]),
    otherwise: Joi.any().strip(),
  }),

  // number: khoảng để lọc dạng ô tích (tối đa 10); các kiểu khác: bỏ qua
  ranges: Joi.when("type", {
    is: "number",
    then: Joi.array().items(rangeSchema).max(10).messages({
      "array.max": "Tối đa 10 khoảng lọc",
    }),
    otherwise: Joi.any().strip(),
  }),

  required: Joi.boolean().default(false),
  filterable: Joi.boolean().default(false),
});

const attributesField = Joi.array()
  .items(attributeSchema)
  .unique("key")
  .messages({
    "array.unique": "Key của các thuộc tính không được trùng nhau",
  });

const baseFields = {
  name: Joi.string().trim().min(2).max(60).messages({
    "string.empty": "Tên danh mục không được để trống",
    "string.min": "Tên danh mục phải có ít nhất 2 ký tự",
    "string.max": "Tên danh mục không được quá 60 ký tự",
  }),

  slug: Joi.string().trim().lowercase().max(80).pattern(SLUG_REGEX).messages({
    "string.pattern.base":
      "Slug chỉ gồm chữ thường, số và dấu gạch ngang (vd: dien-thoai)",
    "string.max": "Slug không được quá 80 ký tự",
  }),

  description: Joi.string().trim().max(500).allow("").messages({
    "string.max": "Mô tả không được quá 500 ký tự",
  }),

  image: Joi.string().trim().uri().allow("", null).messages({
    "string.uri": "Ảnh phải là một đường dẫn (URL) hợp lệ",
  }),

  isActive: Joi.boolean(),

  order: Joi.number().integer().min(0).messages({
    "number.base": "Thứ tự phải là số",
    "number.min": "Thứ tự không được nhỏ hơn 0",
    "number.integer": "Thứ tự phải là số nguyên",
  }),

  attributes: attributesField,
};

// Bỏ field lạ (vd client gửi _id, createdAt...) thay vì báo lỗi
const options = { stripUnknown: true };

export const createCategorySchema = Joi.object({
  ...baseFields,
  name: baseFields.name.required().messages({
    "any.required": "Tên danh mục là bắt buộc",
  }),
  attributes: attributesField.default([]),
}).prefs(options);

export const updateCategorySchema = Joi.object(baseFields)
  .min(1)
  .messages({ "object.min": "Cần ít nhất một trường để cập nhật" })
  .prefs(options);

export const updateCategoryStatusSchema = Joi.object({
  isActive: Joi.boolean().required().messages({
    "boolean.base": "isActive phải là true hoặc false",
    "any.required": "isActive là bắt buộc",
  }),
}).prefs(options);

export const adminListCategoryQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  search: Joi.string().trim().max(100).allow("").default(""),
  isActive: Joi.boolean(),
  sortBy: Joi.string()
    .valid("order", "name", "createdAt", "updatedAt", "isActive")
    .default("order"),
  sortOrder: Joi.string().valid("asc", "desc").default("asc"),
}).prefs(options);
