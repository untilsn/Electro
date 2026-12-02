import Joi from "joi";
import { OTP_LENGTH } from "../config/otp.config.js";

const email = Joi.string().trim().lowercase().email().required().messages({
  "string.empty": "Email không được để trống",
  "string.email": "Email không hợp lệ",
  "any.required": "Email là bắt buộc",
});

// Quy tắc mật khẩu khớp với form phía client: >= 8 ký tự, có chữ và số
export const password = Joi.string()
  .min(8)
  .max(64)
  .pattern(/[A-Za-z]/, "letter")
  .pattern(/\d/, "digit")
  .required()
  .messages({
    "string.empty": "Mật khẩu không được để trống",
    "string.min": "Mật khẩu phải có ít nhất 8 ký tự",
    "string.max": "Mật khẩu không được quá 64 ký tự",
    "string.pattern.name": "Mật khẩu phải có cả chữ cái và chữ số",
    "any.required": "Mật khẩu là bắt buộc",
  });

const otp = Joi.string()
  .trim()
  .pattern(new RegExp(`^\\d{${OTP_LENGTH}}$`))
  .required()
  .messages({
    "string.empty": "Vui lòng nhập mã OTP",
    "string.pattern.base": `Mã OTP gồm ${OTP_LENGTH} chữ số`,
    "any.required": "Mã OTP là bắt buộc",
  });

export const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(60).required().messages({
    "string.empty": "Tên người dùng không được để trống",
    "string.min": "Tên người dùng phải có ít nhất 2 ký tự",
    "string.max": "Tên người dùng không được quá 60 ký tự",
    "any.required": "Tên người dùng là bắt buộc",
  }),
  email,
  password,
  // Client chỉ dùng để kiểm tra; nếu có gửi lên thì phải khớp, và không được lưu
  confirmPassword: Joi.any().valid(Joi.ref("password")).strip().messages({
    "any.only": "Xác nhận mật khẩu không khớp",
  }),
});

export const loginSchema = Joi.object({
  email,
  password: Joi.string().required().messages({
    "string.empty": "Mật khẩu không được để trống",
    "any.required": "Mật khẩu là bắt buộc",
  }),
});

export const verifyAccountSchema = Joi.object({ email, otp });

export const resendOtpSchema = Joi.object({ email });

export const forgotPasswordSchema = Joi.object({ email });

export const verifyResetOtpSchema = Joi.object({ email, otp });

export const resetPasswordSchema = Joi.object({
  reset_token: Joi.string().required().messages({
    "string.empty": "Thiếu phiên đặt lại mật khẩu",
    "any.required": "Thiếu phiên đặt lại mật khẩu",
  }),
  new_password: password,
});
