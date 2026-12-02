import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { loginWithGoogle } from "../services/auth.service.js";
import AppError from "../utils/error.util.js";
import config from "./env.config.js";

/*
Google OAuth - chỉ dùng cho client (khách hàng). Admin đăng nhập bằng email + mật khẩu riêng.

Biến môi trường (server/.env):
  GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
  GOOGLE_REDIRECT_URL=http://localhost:5000/api/auth/google/callback

GOOGLE_REDIRECT_URL phải:
  1. trùng từng ký tự với "Authorized redirect URI" trong Google Cloud Console, và
  2. trỏ về chính route callback của server (auth.router.js: GET /api/auth/google/callback).
*/
export const GOOGLE_CALLBACK_PATH = "/api/auth/google/callback";

/** Chỉ đăng ký strategy khi đã cấu hình Google (strategy ném lỗi nếu clientID rỗng) */
export const isGoogleConfigured = Boolean(
  config.GOOGLE_CLIENT_ID &&
  config.GOOGLE_CLIENT_SECRET &&
  config.GOOGLE_REDIRECT_URL,
);

/** Trả về mô tả lỗi nếu GOOGLE_REDIRECT_URL sai dạng / không khớp route callback, ngược lại null */
const getRedirectUrlProblem = (value) => {
  let url;
  try {
    url = new URL(value);
  } catch {
    return "không phải một URL hợp lệ (cần dạng http://localhost:5000/api/auth/google/callback)";
  }
  if (url.pathname !== GOOGLE_CALLBACK_PATH) {
    return `đường dẫn phải là ${GOOGLE_CALLBACK_PATH} (đang là ${url.pathname})`;
  }
  return null;
};

if (!isGoogleConfigured) {
  const missing = [
    "GOOGLE_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
    "GOOGLE_REDIRECT_URL",
  ].filter((key) => !config[key]);
  console.warn(
    `Google OAuth đang TẮT - thiếu trong server/.env: ${missing.join(", ")}`,
  );
} else {
  const problem = getRedirectUrlProblem(config.GOOGLE_REDIRECT_URL);
  if (problem) {
    console.warn(`Cảnh báo: GOOGLE_REDIRECT_URL ${problem}.`);
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID: config.GOOGLE_CLIENT_ID,
        clientSecret: config.GOOGLE_CLIENT_SECRET,
        callbackURL: config.GOOGLE_REDIRECT_URL,
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          done(null, await loginWithGoogle(profile));
        } catch (error) {
          // Lỗi nghiệp vụ (email trùng, bị khóa...) -> báo "không đăng nhập được" kèm mã lỗi
          if (error instanceof AppError) {
            return done(null, false, { code: error.extra?.code });
          }
          done(error);
        }
      },
    ),
  );

  console.log(`Google OAuth đã bật (redirect: ${config.GOOGLE_REDIRECT_URL})`);
}

export default passport;
