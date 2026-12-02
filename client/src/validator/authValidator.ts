import * as yup from "yup";

const email = yup
  .string()
  .trim()
  .required("Vui lòng nhập địa chỉ email")
  .email("Địa chỉ email không hợp lệ");

export const newPassword = yup
  .string()
  .required("Vui lòng nhập mật khẩu")
  .min(8, "Mật khẩu tối thiểu 8 ký tự")
  .matches(/[A-Za-z]/, "Mật khẩu phải có ít nhất 1 chữ cái")
  .matches(/\d/, "Mật khẩu phải có ít nhất 1 chữ số");

const confirmPassword = yup
  .string()
  .required("Vui lòng nhập lại mật khẩu")
  .oneOf([yup.ref("password")], "Mật khẩu xác nhận không khớp");

export const loginSchema = yup.object({
  email,
  password: yup.string().required("Vui lòng nhập mật khẩu").min(6, "Mật khẩu tối thiểu 6 ký tự"),
});

export const registerSchema = yup.object({
  fullName: yup
    .string()
    .trim()
    .required("Vui lòng nhập họ và tên")
    .min(2, "Họ và tên tối thiểu 2 ký tự")
    .max(60, "Họ và tên tối đa 60 ký tự"),
  email,
  password: newPassword,
  confirmPassword,
});

export const resetPasswordSchema = yup.object({ password: newPassword, confirmPassword });

export const forgotPasswordSchema = yup.object({ email });

export type LoginValues = yup.InferType<typeof loginSchema>;
export type RegisterValues = yup.InferType<typeof registerSchema>;
export type ResetPasswordValues = yup.InferType<typeof resetPasswordSchema>;
export type ForgotPasswordValues = yup.InferType<typeof forgotPasswordSchema>;
