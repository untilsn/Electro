import express from "express";
import { optionalAuthenticate } from "../../middlewares/auth.middleware.js";
import { chatbotDailyLimiter, chatbotLimiter } from "../../middlewares/rateLimit.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { chatbotRequestSchema } from "../../validators/chatbot.validator.js";
import {
  chatbotChatController,
  chatbotStatusController,
  chatbotStreamController,
} from "../../controllers/chatbot.controller.js";

/**
 * /api/chatbot – AI tư vấn sản phẩm. Khách chưa đăng nhập vẫn dùng được;
 * đăng nhập thêm được tra cứu đơn hàng của chính mình (xem optionalAuthenticate).
 */
const chatbotRouter = express.Router();

const chat = [chatbotLimiter, chatbotDailyLimiter, optionalAuthenticate, validate(chatbotRequestSchema)];

chatbotRouter
  .get("/status", chatbotStatusController)
  .post("/chat", ...chat, chatbotChatController)
  .post("/stream", ...chat, chatbotStreamController);

export default chatbotRouter;
