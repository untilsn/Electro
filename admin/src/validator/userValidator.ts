import * as yup from "yup";

const PHONE_REGEX = /^(?:\+84|0)\d{9,10}$/;

const nameField = yup
  .string()
  .trim()
  .required("Vui lòng nhập họ và tên")
  .min(2, "Họ và tên tối thiểu 2 ký tự")
  .max(60, "Họ và tên không quá 60 ký tự");

const phoneField = yup
  .string()
  .trim()
  .default("")
  .test(
    "phone-format",
    "Số điện thoại không hợp lệ (vd: 0901234567)",
    (value) => !value || PHONE_REGEX.test(value),
  );

/** Quy tắc mật khẩu khớp với server và form đăng ký của client: 8–64 ký tự, có chữ và số */
const passwordRules = yup
  .string()
  .default("")
  .max(64, "Mật khẩu không quá 64 ký tự")
  .test(
    "password-strength",
    "Mật khẩu tối thiểu 8 ký tự và có cả chữ lẫn số",
    (value) => !value || (value.length >= 8 && /[A-Za-z]/.test(value) && /\d/.test(value)),
  );

export const userCreateSchema = yup.object({
  name: nameField,
  email: yup
    .string()
    .trim()
    .lowercase()
    .required("Vui lòng nhập email")
    .email("Email không hợp lệ"),
  phone: phoneField,
  password: passwordRules.required("Vui lòng nhập mật khẩu"),
  role: yup.string().oneOf(["user", "admin"]).required().default("user"),
});

/** Form sửa: email không sửa được, vai trò đổi ở trang riêng; mật khẩu để trống = giữ nguyên */
export const userEditSchema = yup.object({
  name: nameField,
  phone: phoneField,
  password: passwordRules,
});

export type UserFormValues = yup.InferType<typeof userCreateSchema>;
