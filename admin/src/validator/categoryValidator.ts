import * as yup from "yup";

import { ATTRIBUTE_TYPES } from "@/types/category";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const KEY_REGEX = /^[a-z][a-z0-9_]*$/;

const optionalNumber = (message: string) =>
  yup.number().typeError(message).min(0, "Không được nhỏ hơn 0").optional();

const rangeSchema = yup
  .object({
    label: yup.string().trim().max(50, "Nhãn không quá 50 ký tự").default(""),
    min: optionalNumber("Giá trị min phải là số"),
    max: optionalNumber("Giá trị max phải là số"),
  })
  .test(
    "has-bound",
    "Mỗi khoảng cần có min hoặc max",
    (range) => range.min !== undefined || range.max !== undefined,
  )
  .test(
    "min-lt-max",
    "min phải nhỏ hơn max",
    (range) => range.min === undefined || range.max === undefined || range.min < range.max,
  );

const attributeSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required("Nhập tên thuộc tính")
    .max(50, "Tên thuộc tính không quá 50 ký tự"),
  key: yup
    .string()
    .trim()
    .required("Nhập key thuộc tính")
    .max(30, "Key không quá 30 ký tự")
    .matches(KEY_REGEX, "Chỉ gồm chữ thường, số, gạch dưới và bắt đầu bằng chữ (vd: screen_size)"),
  type: yup.string().oneOf(ATTRIBUTE_TYPES).required("Chọn kiểu dữ liệu"),
  unit: yup.string().trim().max(20, "Đơn vị không quá 20 ký tự").default(""),
  options: yup
    .array()
    .of(yup.string().trim().required())
    .default([])
    .when("type", ([type], schema) =>
      type === "select" ? schema.min(1, "Thêm ít nhất 1 lựa chọn") : schema,
    ),
  ranges: yup.array().of(rangeSchema).max(10, "Tối đa 10 khoảng lọc").default([]),
  required: yup.boolean().default(false),
  filterable: yup.boolean().default(false),
});

export const categoryFormSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required("Vui lòng nhập tên danh mục")
    .min(2, "Tên danh mục tối thiểu 2 ký tự")
    .max(60, "Tên danh mục không quá 60 ký tự"),
  slug: yup
    .string()
    .trim()
    .lowercase()
    .max(80, "Slug không quá 80 ký tự")
    .default("")
    .test(
      "slug-format",
      "Slug chỉ gồm chữ thường, số và dấu gạch ngang (vd: dien-thoai)",
      (value) => !value || SLUG_REGEX.test(value),
    ),
  description: yup.string().trim().max(500, "Mô tả không quá 500 ký tự").default(""),
  order: yup
    .number()
    .typeError("Thứ tự phải là số")
    .integer("Thứ tự phải là số nguyên")
    .min(0, "Thứ tự không nhỏ hơn 0")
    .required("Nhập thứ tự hiển thị"),
  isActive: yup.boolean().default(true),
  attributes: yup
    .array()
    .of(attributeSchema)
    .default([])
    .test("unique-keys", function (list) {
      const seen = new Set<string>();
      for (const [index, attribute] of (list ?? []).entries()) {
        const key = attribute.key?.trim();
        if (!key) continue;
        if (seen.has(key)) {
          return this.createError({
            path: `${this.path}[${index}].key`,
            message: "Key bị trùng với thuộc tính khác",
          });
        }
        seen.add(key);
      }
      return true;
    }),
});

export type CategoryFormValues = yup.InferType<typeof categoryFormSchema>;
