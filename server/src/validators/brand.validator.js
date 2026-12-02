import Joi from "joi";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const baseFields = {
  name: Joi.string().trim().min(2).max(60).messages({
    "string.empty": "Tên thương hiệu không được để trống",
    "string.min": "Tên thương hiệu phải có ít nhất 2 ký tự",
    "string.max": "Tên thương hiệu không được quá 60 ký tự",
  }),

  // Không bắt buộc: bỏ trống thì backend tự sinh từ tên
  slug: Joi.string().trim().lowercase().max(80).pattern(SLUG_REGEX).messages({
    "string.pattern.base":
      "Slug chỉ gồm chữ thường, số và dấu gạch ngang (vd: apple)",
    "string.max": "Slug không được quá 80 ký tự",
  }),

  logo: Joi.string().trim().uri().allow("", null).messages({
    "string.uri": "Logo phải là một đường dẫn (URL) hợp lệ",
  }),

  description: Joi.string().trim().max(500).allow("").messages({
    "string.max": "Mô tả không được quá 500 ký tự",
  }),

  isActive: Joi.boolean(),
};

// Bỏ field lạ (vd client gửi _id, createdAt...) thay vì báo lỗi
const options = { stripUnknown: true };

export const createBrandSchema = Joi.object({
  ...baseFields,
  name: baseFields.name.required().messages({
    "any.required": "Tên thương hiệu là bắt buộc",
  }),
}).prefs(options);

export const updateBrandSchema = Joi.object(baseFields)
  .min(1)
  .messages({ "object.min": "Cần ít nhất một trường để cập nhật" })
  .prefs(options);

export const updateBrandStatusSchema = Joi.object({
  isActive: Joi.boolean().required().messages({
    "boolean.base": "isActive phải là true hoặc false",
    "any.required": "isActive là bắt buộc",
  }),
}).prefs(options);

export const adminListBrandQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  search: Joi.string().trim().max(100).allow("").default(""),
  isActive: Joi.boolean(),
  sortBy: Joi.string()
    .valid("name", "createdAt", "updatedAt", "isActive")
    .default("name"),
  sortOrder: Joi.string().valid("asc", "desc").default("asc"),
}).prefs(options);
