import http from "node:http";
import express from "express";
import corsConfig from "./config/cors.config.js";
import connectDB from "./config/database.config.js";
import config from "./config/env.config.js";
import errorMiddleware from "./middlewares/error.middleware.js";
import mainRouter from "./routes/main.router.js";
import cookieParser from "cookie-parser";
import passport from "./config/passport.config.js";
import { initSocket } from "./socket/index.js";

// Thiếu các biến này thì server vẫn chạy nhưng đăng nhập sẽ lỗi 500 khó hiểu -> dừng ngay và báo rõ
const REQUIRED_ENV = ["MONGO_DB", "ACCESS_TOKEN_SECRET", "REFRESH_TOKEN_SECRET"];
const missingEnv = REQUIRED_ENV.filter((key) => !config[key]);
if (missingEnv.length > 0) {
  console.error(
    `Thiếu biến môi trường trong server/.env: ${missingEnv.join(", ")}\n` +
      "Hãy sao chép .env.example thành .env rồi điền đầy đủ giá trị.",
  );
  process.exit(1);
}
if (!config.ACTION_TOKEN_SECRET) {
  console.warn(
    "Cảnh báo: thiếu ACTION_TOKEN_SECRET - đăng ký (OTP) và quên mật khẩu sẽ không hoạt động.",
  );
}

const app = express();

// Sau reverse proxy (Nginx, Render, Vercel...) mới lấy đúng IP người dùng cho rate limit
if (config.NODE_ENV === "production") app.set("trust proxy", 1);

app.use(corsConfig);
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());
app.use(mainRouter);
app.use(errorMiddleware);

const port = config.PORT || 5000;

// Express và Socket.IO dùng chung một HTTP server (cùng cổng) -> chat realtime hoạt động
const httpServer = http.createServer(app);
initSocket(httpServer);

// Kết nối database trước
await connectDB();

httpServer.listen(port, () => {
  console.log(`Server đang chạy tại http://localhost:${port}`);
});
