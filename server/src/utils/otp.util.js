import crypto from "node:crypto";
import config from "../config/env.config.js";
import { OTP_LENGTH } from "../config/otp.config.js";

/** Sinh OTP 6 chữ số bằng CSPRNG (crypto.randomInt), giữ nguyên số 0 ở đầu: "004213" */
export const generateOtpCode = () =>
  crypto.randomInt(0, 10 ** OTP_LENGTH).toString().padStart(OTP_LENGTH, "0");

/** Băm OTP, gắn kèm userId + type để mã của người này/loại này không dùng được cho chỗ khác */
export const hashOtp = (userId, type, otp) =>
  crypto
    .createHmac("sha256", config.OTP_SECRET || "")
    .update(`${userId}:${type}:${otp}`)
    .digest("hex");

/** So sánh 2 chuỗi hex theo thời gian không đổi (chống timing attack) */
export const isSameHash = (a, b) => {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
};
