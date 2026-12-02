import * as yup from "yup";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const brandFormSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required("Vui lòng nhập tên thương hiệu")
    .min(2, "Tên thương hiệu tối thiểu 2 ký tự")
    .max(60, "Tên thương hiệu không quá 60 ký tự"),
  slug: yup
    .string()
    .trim()
    .lowercase()
    .max(80, "Slug không quá 80 ký tự")
    .default("")
    .test(
      "slug-format",
      "Slug chỉ gồm chữ thường, số và dấu gạch ngang (vd: apple)",
      (value) => !value || SLUG_REGEX.test(value),
    ),
  description: yup.string().trim().max(500, "Mô tả không quá 500 ký tự").default(""),
  isActive: yup.boolean().default(true),
});

export type BrandFormValues = yup.InferType<typeof brandFormSchema>;
