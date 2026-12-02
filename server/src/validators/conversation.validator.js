import Joi from "joi";
import { CONVERSATION_STATUSES } from "../models/conversation.model.js";
import { MESSAGE_MAX_LENGTH } from "../models/message.model.js";
import { objectId } from "./common.validator.js";

const options = { stripUnknown: true };

export const MESSAGES_PAGE_SIZE = 30;

const content = Joi.string()
  .trim()
  .min(1)
  .max(MESSAGE_MAX_LENGTH)
  .required()
  .messages({
    "string.base": "Nội dung tin nhắn không hợp lệ",
    "string.empty": "Tin nhắn không được để trống",
    "string.min": "Tin nhắn không được để trống",
    "string.max": `Tin nhắn không được quá ${MESSAGE_MAX_LENGTH} ký tự`,
    "any.required": "Tin nhắn không được để trống",
  });

/** Lịch sử tin nhắn: lấy lùi theo con trỏ `before` (id tin cũ nhất đang có) */
export const messagesQuerySchema = Joi.object({
  before: objectId,
  limit: Joi.number().integer().min(1).max(50).default(MESSAGES_PAGE_SIZE),
}).prefs(options);

export const adminListConversationsQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  search: Joi.string().trim().max(50).allow("").default(""),
  status: Joi.string()
    .valid("all", ...CONVERSATION_STATUSES)
    .default("all"),
  unreadOnly: Joi.boolean().default(false),
}).prefs(options);

export const updateConversationStatusSchema = Joi.object({
  status: Joi.string()
    .valid(...CONVERSATION_STATUSES)
    .required()
    .messages({
      "any.only": "Trạng thái phải là open hoặc closed",
      "any.required": "Thiếu trạng thái",
    }),
}).prefs(options);

/** Dữ liệu client gửi qua socket `message:send` – không tin bất cứ trường nào ngoài các trường này */
export const sendMessageSocketSchema = Joi.object({
  content,
  // Chỉ admin cần; với khách server bỏ qua và dùng conversation của chính họ
  conversationId: objectId,
}).prefs(options);

export const joinConversationSocketSchema = Joi.object({
  conversationId: objectId,
}).prefs(options);
