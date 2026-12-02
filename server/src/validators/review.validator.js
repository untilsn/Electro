import Joi from "joi";

const rating = Joi.number().integer().min(1).max(5).messages({
  "number.base": "Số sao phải là số",
  "number.integer": "Số sao phải là số nguyên",
  "number.min": "Số sao từ 1 đến 5",
  "number.max": "Số sao từ 1 đến 5",
});

const comment = Joi.string().trim().max(1000).allow("").messages({
  "string.max": "Nhận xét không được quá 1000 ký tự",
});

const options = { stripUnknown: true };

export const createReviewSchema = Joi.object({
  rating: rating.required().messages({ "any.required": "Số sao là bắt buộc" }),
  comment: comment.default(""),
}).prefs(options);

export const updateReviewSchema = Joi.object({ rating, comment })
  .min(1)
  .messages({ "object.min": "Cần ít nhất một trường để cập nhật" })
  .prefs(options);

export const listReviewQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
  rating: Joi.number().integer().min(1).max(5),
}).prefs(options);
