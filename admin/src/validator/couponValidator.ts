import * as yup from "yup";

import { COUPON_CAMPAIGNS } from "@/types/coupon";

const CODE_REGEX = /^[A-Z0-9_-]+$/;

/** Ô số tiền / số lượt lưu dạng chuỗi chữ số; "" = bỏ trống */
const optionalMinOne = (message: string) =>
  yup
    .string()
    .default("")
    .test("min-one", message, (value) => !value || Number(value) >= 1);

export const couponFormSchema = yup.object({
  code: yup
    .string()
    .trim()
    .uppercase()
    .required("Vui lòng nhập mã giảm giá")
    .min(3, "Mã giảm giá tối thiểu 3 ký tự")
    .max(30, "Mã giảm giá không quá 30 ký tự")
    .matches(CODE_REGEX, "Chỉ gồm chữ cái không dấu, số, gạch ngang và gạch dưới (vd: WELCOME10)"),
  description: yup.string().trim().max(200, "Mô tả không quá 200 ký tự").default(""),
  campaignType: yup
    .string()
    .oneOf(COUPON_CAMPAIGNS, "Chọn chương trình phát mã")
    .required("Chọn chương trình phát mã"),
  discountValue: yup
    .number()
    .typeError("Nhập phần trăm giảm")
    .integer("Phần trăm giảm phải là số nguyên")
    .min(1, "Giảm tối thiểu 1%")
    .max(100, "Giảm tối đa 100%")
    .required("Nhập phần trăm giảm"),
  maxDiscount: optionalMinOne("Mức giảm tối đa phải lớn hơn 0"),
  minOrderValue: yup.string().default(""),
  usageLimit: optionalMinOne("Số lượt sử dụng tối thiểu là 1").test(
    "integer",
    "Số lượt sử dụng phải là số nguyên",
    (value) => !value || Number.isInteger(Number(value)),
  ),
  startAt: yup.string().default(""),
  endAt: yup
    .string()
    .default("")
    .test("after-start", "Ngày kết thúc phải sau ngày bắt đầu", function (value) {
      const { startAt } = this.parent as { startAt?: string };
      if (!value || !startAt) return true;
      return new Date(value) > new Date(startAt);
    }),
  isPublic: yup.boolean().default(true),
  isActive: yup.boolean().default(true),
});

export type CouponFormValues = yup.InferType<typeof couponFormSchema>;
