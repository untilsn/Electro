import rateLimit from "express-rate-limit";
import config from "../config/env.config.js";
import AppError from "../utils/error.util.js";

/**
 * Chống dò mật khẩu admin: tối đa 10 lần đăng nhập THẤT BẠI / 15 phút / IP.
 * Đăng nhập thành công không tính vào hạn mức.
 * (Chạy sau reverse proxy thì phải bật `app.set("trust proxy", ...)` – xem server.js)
 */
export const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: (req, res, next) =>
    next(
      new AppError(
        429,
        "Bạn đã thử đăng nhập quá nhiều lần. Vui lòng thử lại sau 15 phút.",
      ),
    ),
});

const chatbotLimitHandler = (message) => (req, res, next) => next(new AppError(429, message));

/**
 * Chống spam chatbot (mỗi tin nhắn tốn tiền gọi AI): giới hạn theo phút và theo ngày / IP.
 * Bộ đếm nằm trong RAM nên reset khi server khởi động lại (đủ dùng cho 1 server).
 */
export const chatbotLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: config.CHATBOT_RATE_LIMIT_PER_MIN,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: chatbotLimitHandler("Bạn nhắn hơi nhanh, vui lòng đợi một chút rồi thử lại."),
});

export const chatbotDailyLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  limit: config.CHATBOT_DAILY_LIMIT,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: chatbotLimitHandler("Bạn đã dùng hết lượt trò chuyện với trợ lý AI hôm nay. Hãy quay lại vào ngày mai."),
});
