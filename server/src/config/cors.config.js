import cors from "cors";
import config from "./env.config.js";

/** Dùng chung cho CORS của REST và Socket.IO */
export const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:4000",

  config.CLIENT_URL || "",
  config.ADMIN_URL || "",
].filter((origin, index, list) => Boolean(origin) && list.indexOf(origin) === index);

const corsConfig = cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`Origin không được phép: ${origin}`));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 200,
});

export default corsConfig;
