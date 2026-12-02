import * as yup from "yup";

import { NOTE_MAX_LENGTH } from "@/constants/checkoutConstant";

/** SĐT Việt Nam: 0xxxxxxxxx hoặc +84xxxxxxxxx (khớp với server) */
const PHONE_REGEX = /^(?:\+84|0)\d{9,10}$/;

/**
 * Form giữ code của Tỉnh/Phường (select cần giá trị chuỗi);
 * tên đi kèm được ghép lại từ danh sách khi gửi lên server.
 */
export const checkoutSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required("Vui lòng nhập họ và tên người nhận")
    .min(2, "Họ và tên tối thiểu 2 ký tự")
    .max(60, "Họ và tên tối đa 60 ký tự"),
  phone: yup
    .string()
    .trim()
    .required("Vui lòng nhập số điện thoại")
    .matches(PHONE_REGEX, "Số điện thoại không hợp lệ"),
  provinceCode: yup.string().required("Vui lòng chọn Tỉnh/Thành phố"),
  wardCode: yup.string().required("Vui lòng chọn Phường/Xã"),
  addressLine: yup
    .string()
    .trim()
    .required("Vui lòng nhập số nhà, tên đường")
    .min(3, "Số nhà, tên đường tối thiểu 3 ký tự")
    .max(120, "Tối đa 120 ký tự"),
  note: yup
    .string()
    .trim()
    .default("")
    .max(NOTE_MAX_LENGTH, `Ghi chú tối đa ${NOTE_MAX_LENGTH} ký tự`),
  paymentMethod: yup
    .mixed<"cod" | "bank_transfer" | "vnpay">()
    .oneOf(["cod", "bank_transfer", "vnpay"], "Vui lòng chọn phương thức thanh toán")
    .required("Vui lòng chọn phương thức thanh toán"),
});

export type CheckoutFormValues = yup.InferType<typeof checkoutSchema>;
