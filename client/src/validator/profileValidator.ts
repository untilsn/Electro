import * as yup from "yup";

import { newPassword } from "./authValidator";

/** SĐT Việt Nam: 0xxxxxxxxx hoặc +84xxxxxxxxx (khớp với server) */
const PHONE_REGEX = /^(?:\+84|0)\d{9,10}$/;

/**
 * Form hồ sơ giữ code của Tỉnh/Phường (select cần giá trị chuỗi);
 * tên đi kèm được ghép lại từ danh sách khi gửi lên server.
 */
export const profileSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required("Vui lòng nhập họ và tên")
    .min(2, "Họ và tên tối thiểu 2 ký tự")
    .max(60, "Họ và tên tối đa 60 ký tự"),
  phone: yup
    .string()
    .trim()
    .default("")
    .matches(PHONE_REGEX, { message: "Số điện thoại không hợp lệ", excludeEmptyString: true }),
  addressLine: yup.string().trim().default("").max(120, "Tối đa 120 ký tự"),
  provinceCode: yup.string().default(""),
  // Đã chọn tỉnh thì bắt buộc chọn phường/xã (địa chỉ phải đủ cấp hoặc để trống)
  wardCode: yup
    .string()
    .default("")
    .when("provinceCode", {
      is: (provinceCode: string) => Boolean(provinceCode),
      then: (schema) => schema.required("Vui lòng chọn Phường/Xã"),
    }),
});

export const changePasswordSchema = yup.object({
  currentPassword: yup.string().required("Vui lòng nhập mật khẩu hiện tại"),
  newPassword: newPassword.notOneOf(
    [yup.ref("currentPassword")],
    "Mật khẩu mới phải khác mật khẩu hiện tại",
  ),
  confirmPassword: yup
    .string()
    .required("Vui lòng nhập lại mật khẩu mới")
    .oneOf([yup.ref("newPassword")], "Mật khẩu xác nhận không khớp"),
});

export type ProfileFormValues = yup.InferType<typeof profileSchema>;
export type ChangePasswordValues = yup.InferType<typeof changePasswordSchema>;
