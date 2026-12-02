import * as yup from "yup";

export const newsletterSchema = yup.object({
  email: yup
    .string()
    .trim()
    .required("Vui lòng nhập địa chỉ email")
    .email("Địa chỉ email không hợp lệ"),
});

export type NewsletterValues = yup.InferType<typeof newsletterSchema>;
