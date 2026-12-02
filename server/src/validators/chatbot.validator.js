import Joi from "joi";

export const CHATBOT_MESSAGE_MAX_LENGTH = 1000;
const MAX_MESSAGES = 30;

const messageSchema = Joi.object({
  role: Joi.string().valid("user", "assistant").required(),
  content: Joi.string()
    .trim()
    .min(1)
    .max(CHATBOT_MESSAGE_MAX_LENGTH * 4) // câu trả lời cũ của trợ lý có thể dài hơn tin của khách
    .required(),
}).prefs({ stripUnknown: true });

/** Client gửi toàn bộ hội thoại hiện tại (server không lưu); tin cuối phải là của khách */
export const chatbotRequestSchema = Joi.object({
  messages: Joi.array()
    .items(messageSchema)
    .min(1)
    .max(MAX_MESSAGES)
    .required()
    .custom((messages, helpers) => {
      const last = messages.at(-1);
      if (last.role !== "user") return helpers.message("Tin nhắn cuối phải là của người dùng");
      if (last.content.length > CHATBOT_MESSAGE_MAX_LENGTH) {
        return helpers.message(`Tin nhắn không được quá ${CHATBOT_MESSAGE_MAX_LENGTH} ký tự`);
      }
      return messages;
    })
    .messages({
      "array.base": "messages phải là một mảng",
      "array.min": "Cần ít nhất 1 tin nhắn",
      "array.max": `Hội thoại quá dài (tối đa ${MAX_MESSAGES} tin)`,
      "any.required": "messages là bắt buộc",
      "string.empty": "Tin nhắn không được để trống",
    }),
}).prefs({ stripUnknown: true });
