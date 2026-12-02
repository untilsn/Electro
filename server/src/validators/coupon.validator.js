import Joi from "joi";
import { COUPON_CAMPAIGNS } from "../models/coupon.model.js";

const CODE_REGEX = /^[A-Z0-9_-]+$/;

const baseFields = {
  code: Joi.string().trim().uppercase().min(3).max(30).pattern(CODE_REGEX).messages({
    "string.empty": "Mã giảm giá không được để trống",
    "string.min": "Mã giảm giá phải có ít nhất 3 ký tự",
    "string.max": "Mã giảm giá không được quá 30 ký tự",
    "string.pattern.base": "Mã chỉ gồm chữ cái không dấu, số, dấu gạch ngang và gạch dưới (vd: WELCOME10)",
  }),

  description: Joi.string().trim().max(200).allow("").messages({
    "string.max": "Mô tả không được quá 200 ký tự",
  }),

  campaignType: Joi.string()
    .valid(...COUPON_CAMPAIGNS)
    .messages({ "any.only": `Chương trình phải là một trong: ${COUPON_CAMPAIGNS.join(", ")}` }),

  discountValue: Joi.number().integer().min(1).max(100).messages({
    "number.base": "Phần trăm giảm phải là số",
    "number.integer": "Phần trăm giảm phải là số nguyên",
    "number.min": "Phần trăm giảm tối thiểu là 1%",
    "number.max": "Phần trăm giảm tối đa là 100%",
  }),

  maxDiscount: Joi.number().integer().min(1).allow(null).messages({
    "number.base": "Mức giảm tối đa phải là số",
    "number.integer": "Mức giảm tối đa phải là số nguyên (VND)",
    "number.min": "Mức giảm tối đa phải lớn hơn 0",
  }),

  minOrderValue: Joi.number().integer().min(0).messages({
    "number.base": "Đơn hàng tối thiểu phải là số",
    "number.integer": "Đơn hàng tối thiểu phải là số nguyên (VND)",
    "number.min": "Đơn hàng tối thiểu không được âm",
  }),

  usageLimit: Joi.number().integer().min(1).allow(null).messages({
    "number.base": "Số lượt sử dụng phải là số",
    "number.integer": "Số lượt sử dụng phải là số nguyên",
    "number.min": "Số lượt sử dụng tối thiểu là 1",
  }),

  // startAt phải khai báo trước endAt: endAt so sánh với startAt trong cùng request
  startAt: Joi.date().iso().allow(null).messages({
    "date.base": "Ngày bắt đầu không hợp lệ",
    "date.format": "Ngày bắt đầu không hợp lệ",
  }),
  endAt: Joi.date()
    .iso()
    .allow(null)
    .custom((value, helpers) => {
      const startAt = helpers.state.ancestors[0]?.startAt;
      if (value && startAt && new Date(value) <= new Date(startAt)) {
        return helpers.error("date.endAfterStart");
      }
      return value;
    })
    .messages({
      "date.base": "Ngày kết thúc không hợp lệ",
      "date.format": "Ngày kết thúc không hợp lệ",
      "date.endAfterStart": "Ngày kết thúc phải sau ngày bắt đầu",
    }),

  isPublic: Joi.boolean(),
  isActive: Joi.boolean(),
};

// usedCount do hệ thống tự tăng nên không nằm trong schema: field lạ bị bỏ qua
const options = { stripUnknown: true };

export const createCouponSchema = Joi.object({
  ...baseFields,
  code: baseFields.code.required().messages({ "any.required": "Mã giảm giá là bắt buộc" }),
  campaignType: baseFields.campaignType.required().messages({
    "any.required": "Chương trình là bắt buộc",
  }),
  discountValue: baseFields.discountValue.required().messages({
    "any.required": "Phần trăm giảm là bắt buộc",
  }),
}).prefs(options);

// Chỉ gửi endAt (không gửi startAt) thì service so sánh lại với startAt đang lưu
export const updateCouponSchema = Joi.object(baseFields)
  .min(1)
  .messages({ "object.min": "Cần ít nhất một trường để cập nhật" })
  .prefs(options);

export const updateCouponStatusSchema = Joi.object({
  isActive: Joi.boolean().required().messages({
    "boolean.base": "isActive phải là true hoặc false",
    "any.required": "isActive là bắt buộc",
  }),
}).prefs(options);

export const COUPON_SORT_FIELDS = [
  "createdAt",
  "code",
  "campaignType",
  "discountValue",
  "minOrderValue",
  "usedCount",
  "isActive",
];

export const adminListCouponQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  search: Joi.string().trim().max(50).allow("").default(""),
  campaignType: Joi.string().valid(...COUPON_CAMPAIGNS),
  isActive: Joi.boolean(),
  sortBy: Joi.string()
    .valid(...COUPON_SORT_FIELDS)
    .default("createdAt"),
  sortOrder: Joi.string().valid("asc", "desc").default("desc"),
}).prefs(options);
