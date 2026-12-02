import Joi from "joi";
import { MAX_IMAGES } from "../models/product.model.js";
import { objectId } from "./common.validator.js";
import { variantInputSchema } from "./variant.validator.js";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SPEC_KEY_REGEX = /^[a-z][a-z0-9_]*$/;
const MAX_VARIANTS = 50;

const imagesField = Joi.array()
  .items(Joi.string().trim().uri().messages({ "string.uri": "Ảnh phải là URL hợp lệ" }))
  .min(1)
  .max(MAX_IMAGES)
  .unique()
  .messages({
    "array.min": "Sản phẩm phải có ít nhất 1 ảnh",
    "array.max": `Sản phẩm chỉ được tối đa ${MAX_IMAGES} ảnh`,
    "array.unique": "Các ảnh không được trùng nhau",
  });

// Chỉ kiểm tra dạng chung ở đây; kiểm tra theo danh mục nằm ở specification.service.js
const specificationsField = Joi.object()
  .pattern(Joi.string(), Joi.any())
  .custom((value, helpers) => {
    const bad = Object.keys(value).find((key) => !SPEC_KEY_REGEX.test(key));
    return bad
      ? helpers.message(
          `Key thông số "${bad}" không hợp lệ (chỉ gồm chữ thường, số, dấu gạch dưới, bắt đầu bằng chữ)`,
        )
      : value;
  })
  .messages({ "object.base": "specifications phải là một object" });

const baseFields = {
  name: Joi.string().trim().min(2).max(150).messages({
    "string.empty": "Tên sản phẩm không được để trống",
    "string.min": "Tên sản phẩm phải có ít nhất 2 ký tự",
    "string.max": "Tên sản phẩm không được quá 150 ký tự",
  }),
  slug: Joi.string().trim().lowercase().max(180).pattern(SLUG_REGEX).messages({
    "string.pattern.base": "Slug chỉ gồm chữ thường, số và dấu gạch ngang",
  }),
  brand: objectId,
  category: objectId,
  description: Joi.string().trim().max(10000).allow("").messages({
    "string.max": "Mô tả không được quá 10.000 ký tự",
  }),
  images: imagesField,
  specifications: specificationsField,
  isHot: Joi.boolean(),
  isActive: Joi.boolean(),
};

const options = { stripUnknown: true };

/**
 * Tạo sản phẩm KÈM variants (tối thiểu 1):
 *  - sản phẩm không phân loại: 1 variant không có attributes (chỉ price, stock, discountPercent)
 *  - sản phẩm có phân loại   : mỗi tổ hợp lựa chọn là một variant
 * Giá/giảm giá/tồn kho chỉ nằm ở variant, nên Product không nhận các trường này.
 */
export const createProductSchema = Joi.object({
  ...baseFields,
  name: baseFields.name.required().messages({ "any.required": "Tên sản phẩm là bắt buộc" }),
  brand: baseFields.brand.required().messages({ "any.required": "Thương hiệu là bắt buộc" }),
  category: baseFields.category.required().messages({ "any.required": "Danh mục là bắt buộc" }),
  images: baseFields.images.required().messages({ "any.required": "Sản phẩm phải có ít nhất 1 ảnh" }),
  specifications: baseFields.specifications.default({}),
  variants: Joi.array()
    .items(variantInputSchema)
    .min(1)
    .max(MAX_VARIANTS)
    .required()
    .messages({
      "array.min": "Sản phẩm phải có ít nhất 1 phân loại (variant)",
      "array.max": `Sản phẩm chỉ được tối đa ${MAX_VARIANTS} phân loại`,
      "any.required": "Sản phẩm phải có ít nhất 1 phân loại (variant)",
    }),
}).prefs(options);

// Không có giá/kho/giảm giá: những trường đó sửa ở variant (client gửi thừa sẽ bị bỏ qua)
export const updateProductSchema = Joi.object(baseFields)
  .min(1)
  .messages({ "object.min": "Cần ít nhất một trường để cập nhật" })
  .prefs(options);

export const updateProductStatusSchema = Joi.object({
  isActive: Joi.boolean(),
  isHot: Joi.boolean(),
})
  .min(1)
  .messages({ "object.min": "Cần isActive hoặc isHot" })
  .prefs(options);

const listBase = {
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(12),
  search: Joi.string().trim().max(100).allow("").default(""),
  isHot: Joi.boolean(),
};

export const adminListProductQuerySchema = Joi.object({
  ...listBase,
  limit: Joi.number().integer().min(1).max(100).default(10),
  category: objectId,
  brand: objectId,
  isActive: Joi.boolean(),
  sortBy: Joi.string().valid("createdAt", "name", "minPrice", "totalStock", "ratingAverage").default("createdAt"),
  sortOrder: Joi.string().valid("asc", "desc").default("desc"),
}).prefs(options);

// Cho phép thêm các param lọc thông số dạng spec[ram]=8GB (xử lý ở specification.service.js)
export const publicListProductQuerySchema = Joi.object({
  ...listBase,
  category: Joi.string().trim().max(80), // slug
  brand: Joi.string().trim().max(300), // slug, nhiều giá trị cách nhau bằng dấu phẩy
  minPrice: Joi.number().integer().min(0),
  maxPrice: Joi.number().integer().min(0),
  inStock: Joi.boolean(),
  onSale: Joi.boolean(),
  sort: Joi.string()
    .valid("featured", "newest", "price_asc", "price_desc", "rating", "discount", "name")
    .default("featured"),
}).unknown(true);

export const productFiltersQuerySchema = Joi.object({
  category: Joi.string().trim().max(80), // slug
}).prefs(options);
