import * as yup from "yup";

export const loginSchema = yup.object({
  email: yup
    .string()
    .trim()
    .required("Vui lòng nhập địa chỉ email")
    .email("Địa chỉ email không hợp lệ"),
  password: yup.string().required("Vui lòng nhập mật khẩu").min(6, "Mật khẩu tối thiểu 6 ký tự"),
});

export type LoginValues = yup.InferType<typeof loginSchema>;
