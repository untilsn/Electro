import * as yup from "yup";

import { MAX_IMAGES, MAX_OPTIONS } from "@/constants/productConstant";
import { isHttpUrl } from "@/utils/product";
import type { SpecFormValues } from "@/utils/specs";

// ------------------------------------------------------------------ Thông tin sản phẩm

export interface ProductFormValues {
  name: string;
  slug: string;
  brand: string;
  category: string;
  description: string;
  images: string[];
  specifications: SpecFormValues;
  isActive: boolean;
  isHot: boolean;
}

export const productSchema: yup.ObjectSchema<ProductFormValues> = yup.object({
  name: yup
    .string()
    .trim()
    .required("Vui lòng nhập tên sản phẩm")
    .min(2, "Tên sản phẩm tối thiểu 2 ký tự")
    .max(150, "Tên sản phẩm tối đa 150 ký tự"),
  slug: yup
    .string()
    .trim()
    .max(180, "Slug tối đa 180 ký tự")
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message: "Slug chỉ gồm chữ thường, số và dấu gạch ngang",
      excludeEmptyString: true,
    })
    .default(""),
  brand: yup.string().required("Vui lòng chọn thương hiệu"),
  category: yup.string().required("Vui lòng chọn danh mục"),
  description: yup.string().trim().max(10000, "Mô tả tối đa 10.000 ký tự").default(""),
  images: yup
    .array()
    .of(
      yup
        .string()
        .required()
        .test("url", "Ảnh phải là đường dẫn http(s) hợp lệ", (v) => isHttpUrl(v ?? "")),
    )
    .required()
    .min(1, "Cần ít nhất 1 ảnh")
    .max(MAX_IMAGES, `Tối đa ${MAX_IMAGES} ảnh`),
  specifications: yup.mixed<SpecFormValues>().default({}).required(),
  isActive: yup.boolean().required(),
  isHot: yup.boolean().required(),
});

// ------------------------------------------------------------------ Một phân loại (form riêng)

export interface OptionPair {
  name: string;
  value: string;
}

export interface VariantFormValues {
  options: OptionPair[];
  sku: string;
  price: string;
  discountPercent: string;
  stock: string;
  image: string;
  isActive: boolean;
}

export const integerString = (label: string, min: number, max: number) =>
  yup
    .string()
    .trim()
    .required(`Vui lòng nhập ${label}`)
    .test("integer", `${label} phải là số nguyên`, (value) => /^\d+$/.test(value ?? ""))
    .test(
      "range",
      `${label} từ ${min.toLocaleString("vi-VN")} đến ${max.toLocaleString("vi-VN")}`,
      (value) => {
        const parsed = Number(value);
        return parsed >= min && parsed <= max;
      },
    );

export const variantSchema: yup.ObjectSchema<VariantFormValues> = yup.object({
  options: yup
    .array()
    .of(
      yup.object({
        name: yup
          .string()
          .trim()
          .required("Nhập tên lựa chọn")
          .max(30, "Tối đa 30 ký tự")
          .test("chars", "Không chứa dấu . hoặc $", (value) => !/[.$]/.test(value ?? "")),
        value: yup.string().trim().required("Nhập giá trị").max(50, "Tối đa 50 ký tự"),
      }),
    )
    .required()
    .max(MAX_OPTIONS, `Tối đa ${MAX_OPTIONS} lựa chọn`)
    .test("unique", "Tên các lựa chọn không được trùng nhau", (list) => {
      const names = (list ?? []).map((option) => option.name.trim().toLowerCase());
      return new Set(names).size === names.length;
    }),
  sku: yup
    .string()
    .trim()
    .max(80, "SKU tối đa 80 ký tự")
    .matches(/^[A-Za-z0-9][A-Za-z0-9-]*$/, {
      message: "SKU chỉ gồm chữ, số và dấu gạch ngang",
      excludeEmptyString: true,
    })
    .default(""),
  price: integerString("giá", 1000, 1_000_000_000),
  discountPercent: integerString("phần trăm giảm giá", 0, 90),
  stock: integerString("tồn kho", 0, 1_000_000),
  image: yup
    .string()
    .trim()
    .default("")
    .test("url", "Ảnh phải là đường dẫn http(s) hợp lệ", (value) => !value || isHttpUrl(value)),
  isActive: yup.boolean().required(),
});
