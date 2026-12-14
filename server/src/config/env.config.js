import dotenv from "dotenv";
dotenv.config({ quiet: true });

// Nhà cung cấp AI cho chatbot: "gemini" (mặc định, có gói miễn phí) hoặc "anthropic" (Claude, trả phí)
const CHATBOT_PROVIDER = ["gemini", "anthropic"].includes((process.env.CHATBOT_PROVIDER || "").trim().toLowerCase())
  ? process.env.CHATBOT_PROVIDER.trim().toLowerCase()
  : "gemini";
// Tên model đổi khá thường xuyên -> luôn có thể ghi đè bằng CHATBOT_MODEL trong .env
const DEFAULT_CHATBOT_MODELS = { gemini: "gemini-3.5-flash-lite", anthropic: "claude-haiku-5-5" };

const stripTrailingSlash = (url) => url.trim().replace(/\/+$/, "");

const config = {
  PORT: process.env.PORT || 5000,
  // Số vòng salt của bcrypt (hỗ trợ cả SALT_ROUNDS lẫn SALT trong .env)
  SALT_ROUNDS: Number(process.env.SALT_ROUNDS || process.env.SALT) || 10,
  NODE_ENV: process.env.NODE_ENV || "development",
  // Bỏ dấu "/" ở cuối: nếu lỡ nhập thừa thì CORS và link redirect (VNPay, Google) vẫn đúng
  CLIENT_URL: stripTrailingSlash(process.env.CLIENT_URL || "http://localhost:3000"),
  ADMIN_URL: stripTrailingSlash(process.env.ADMIN_URL || "http://localhost:4000"),
  MONGO_DB: process.env.MONGO_DB,
  // Google OAuth - CHỈ dành cho client (admin chỉ đăng nhập bằng email + mật khẩu)
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "",
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || "",
  // Phải trùng "Authorized redirect URI" trong Google Cloud Console,
  // vd: http://localhost:5000/api/auth/google/callback
  GOOGLE_REDIRECT_URL: (process.env.GOOGLE_REDIRECT_URL || "").trim(),

  // send email
  EMAIL_CLIENT: process.env.EMAIL_CLIENT || "",
  EMAIL_APP_PASSWORD: process.env.EMAIL_APP_PASSWORD || "",
  // jwt
  ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET,
  ACCESS_TOKEN_EXPIRES_IN: process.env.ACCESS_TOKEN_EXPIRES_IN,
  ACTION_TOKEN_SECRET: process.env.ACTION_TOKEN_SECRET,
  // Khóa HMAC để băm OTP (không bắt buộc, mặc định dùng ACTION_TOKEN_SECRET)
  OTP_SECRET: process.env.OTP_SECRET || process.env.ACTION_TOKEN_SECRET,
  REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET,
  REFRESH_TOKEN_EXPIRES_IN: process.env.REFRESH_TOKEN_EXPIRES_IN,
  // VNPay (cổng thanh toán). Sandbox: https://sandbox.vnpayment.vn/devreg
  VNPAY_TMN_CODE: process.env.VNPAY_TMN_CODE || "",
  VNPAY_HASH_SECRET: process.env.VNPAY_HASH_SECRET || "",
  VNPAY_URL: process.env.VNPAY_URL || "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html",
  // VNPay chuyển khách về địa chỉ này sau khi thanh toán (server xác thực rồi chuyển tiếp về CLIENT_URL)
  VNPAY_RETURN_URL:
    process.env.VNPAY_RETURN_URL || "http://localhost:5000/api/payments/vnpay/return",
  // CLOUDINARY dev.op
  CLOUDINARY_NAME: process.env.CLOUDINARY_NAME,
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
  CLOUDINARY_BASE_FOLDER: process.env.CLOUDINARY_BASE_FOLDER,

  // AI chatbot tư vấn. Thiếu key của nhà cung cấp đang chọn thì chatbot tự tắt, phần còn lại của server vẫn chạy.
  CHATBOT_ENABLED: process.env.CHATBOT_ENABLED !== "false",
  CHATBOT_PROVIDER,
  // Gemini (Google AI Studio – có gói miễn phí): https://aistudio.google.com/apikey
  GEMINI_API_KEY: (process.env.GEMINI_API_KEY || "").trim(),
  // Claude (Anthropic – trả phí): https://console.anthropic.com/settings/keys
  ANTHROPIC_API_KEY: (process.env.ANTHROPIC_API_KEY || "").trim(),
  CHATBOT_MODEL: (process.env.CHATBOT_MODEL || "").trim() || DEFAULT_CHATBOT_MODELS[CHATBOT_PROVIDER],
  // Gemini tính cả token "suy nghĩ" vào giới hạn này nên mặc định cao hơn
  CHATBOT_MAX_TOKENS: Number(process.env.CHATBOT_MAX_TOKENS) || (CHATBOT_PROVIDER === "gemini" ? 2048 : 1024),
  // Chỉ Gemini 3.x: minimal | low | medium | high. Để trống = mặc định của model. Thấp = trả lời nhanh hơn, ít tốn hạn mức hơn
  CHATBOT_THINKING_LEVEL: (process.env.CHATBOT_THINKING_LEVEL || "").trim().toUpperCase(),
  // Số vòng "gọi công cụ" tối đa cho một câu hỏi (chống lặp vô hạn / tốn hạn mức)
  CHATBOT_MAX_TOOL_ROUNDS: Number(process.env.CHATBOT_MAX_TOOL_ROUNDS) || 4,
  // Giới hạn số tin nhắn gửi tới chatbot trên mỗi IP
  CHATBOT_RATE_LIMIT_PER_MIN: Number(process.env.CHATBOT_RATE_LIMIT_PER_MIN) || 8,
  CHATBOT_DAILY_LIMIT: Number(process.env.CHATBOT_DAILY_LIMIT) || 60,
};

export default config;
