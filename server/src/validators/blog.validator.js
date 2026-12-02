import Joi from "joi";
import { BLOG_STATUSES } from "../models/blog.model.js";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_TAGS = 10;
const MAX_TAG_LENGTH = 30;

/**
 * Tags có thể đến dưới 3 dạng (do multipart/form-data hoặc JSON):
 *  - mảng:            ["iphone", "tin tức"]
 *  - chuỗi JSON:      '["iphone","tin tức"]'
 *  - chuỗi phân cách: "iphone, tin tức"
 * -> luôn chuẩn hóa về mảng chữ thường, bỏ trống, bỏ trùng.
 */
const tagsField = Joi.any()
  .custom((value, helpers) => {
    let list = value;

    if (typeof list === "string") {
      const text = list.trim();
      if (text.startsWith("[")) {
        try {
          list = JSON.parse(text);
        } catch {
          return helpers.error("tags.invalid");
        }
      } else {
        list = text.split(",");
      }
    }

    if (!Array.isArray(list)) return helpers.error("tags.invalid");

    const cleaned = [
      ...new Set(
        list
          .map((tag) => String(tag).trim().toLowerCase().replace(/\s+/g, " "))
          .filter(Boolean),
      ),
    ];

    if (cleaned.length > MAX_TAGS) return helpers.error("tags.max");
    if (cleaned.some((tag) => tag.length > MAX_TAG_LENGTH)) {
      return helpers.error("tags.length");
    }
    return cleaned;
  })
  .messages({
    "tags.invalid": "Tags không hợp lệ",
    "tags.max": `Tối đa ${MAX_TAGS} tags`,
    "tags.length": `Mỗi tag không quá ${MAX_TAG_LENGTH} ký tự`,
  });

const baseFields = {
  title: Joi.string().trim().min(5).max(200).messages({
    "string.empty": "Tiêu đề không được để trống",
    "string.min": "Tiêu đề phải có ít nhất 5 ký tự",
    "string.max": "Tiêu đề không được quá 200 ký tự",
  }),

  // Không bắt buộc: bỏ trống thì backend tự sinh từ tiêu đề
  slug: Joi.string().trim().lowercase().max(200).pattern(SLUG_REGEX).messages({
    "string.pattern.base": "Slug chỉ gồm chữ thường, số và dấu gạch ngang",
    "string.max": "Slug không được quá 200 ký tự",
  }),

  excerpt: Joi.string().trim().min(10).max(300).messages({
    "string.empty": "Mô tả ngắn không được để trống",
    "string.min": "Mô tả ngắn phải có ít nhất 10 ký tự",
    "string.max": "Mô tả ngắn không được quá 300 ký tự",
  }),

  content: Joi.string().trim().min(10).messages({
    "string.empty": "Nội dung không được để trống",
    "string.min": "Nội dung quá ngắn",
  }),

  tags: tagsField,

  status: Joi.string()
    .valid(...BLOG_STATUSES)
    .messages({ "any.only": "Trạng thái phải là draft hoặc published" }),

  isFeatured: Joi.boolean(),

  // Hẹn giờ xuất bản; bỏ trống khi xuất bản thì lấy thời điểm hiện tại
  publishedAt: Joi.date().iso().allow(null, "").empty("").messages({
    "date.format": "Thời gian xuất bản không hợp lệ",
  }),
};

// Bỏ field lạ (vd client gửi author, thumbnailPublicId...) thay vì báo lỗi
const options = { stripUnknown: true };

export const createBlogSchema = Joi.object({
  ...baseFields,
  title: baseFields.title.required().messages({ "any.required": "Tiêu đề là bắt buộc" }),
  excerpt: baseFields.excerpt.required().messages({ "any.required": "Mô tả ngắn là bắt buộc" }),
  content: baseFields.content.required().messages({ "any.required": "Nội dung là bắt buộc" }),
}).prefs(options);

export const updateBlogSchema = Joi.object(baseFields)
  .prefs(options);

export const updateBlogStatusSchema = Joi.object({
  status: Joi.string()
    .valid(...BLOG_STATUSES)
    .required()
    .messages({
      "any.only": "Trạng thái phải là draft hoặc published",
      "any.required": "Trạng thái là bắt buộc",
    }),
}).prefs(options);

export const updateBlogFeaturedSchema = Joi.object({
  isFeatured: Joi.boolean().required().messages({
    "boolean.base": "isFeatured phải là true hoặc false",
    "any.required": "isFeatured là bắt buộc",
  }),
}).prefs(options);

export const adminListBlogQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  search: Joi.string().trim().max(100).allow("").default(""),
  status: Joi.string().valid(...BLOG_STATUSES),
  isFeatured: Joi.boolean(),
  sortBy: Joi.string().valid("createdAt", "publishedAt", "title").default("createdAt"),
  sortOrder: Joi.string().valid("asc", "desc").default("desc"),
}).prefs(options);

export const publicListBlogQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(6),
  search: Joi.string().trim().max(100).allow("").default(""),
  tag: Joi.string().trim().lowercase().max(MAX_TAG_LENGTH).allow("").default(""),
}).prefs(options);

export const publicFeaturedQuerySchema = Joi.object({
  limit: Joi.number().integer().min(1).max(10).default(3),
}).prefs(options);
