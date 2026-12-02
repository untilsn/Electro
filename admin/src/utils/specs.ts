import type { CategoryAttribute } from "@/types/category";
import type { SpecValue } from "@/types/product";

export type SpecFormValue = string | boolean;
export type SpecFormValues = Record<string, SpecFormValue>;

const isBlank = (value: unknown) =>
  value === undefined || value === null || (typeof value === "string" && value.trim() === "");

/** Giá trị đã lưu của sản phẩm -> giá trị trong form (số thành chuỗi để gõ được) */
export const specsToForm = (
  attributes: CategoryAttribute[],
  saved: Record<string, SpecValue> | undefined,
): SpecFormValues => {
  const result: SpecFormValues = {};
  for (const attr of attributes) {
    const value = saved?.[attr.key];
    if (value === undefined || value === null) continue;
    result[attr.key] = typeof value === "boolean" ? value : String(value);
  }
  return result;
};

/** Kiểm tra theo định nghĩa của danh mục (khớp luật ở server) -> { key: thông báo lỗi } */
export const validateSpecs = (
  attributes: CategoryAttribute[],
  values: SpecFormValues,
): Record<string, string> => {
  const errors: Record<string, string> = {};

  for (const attr of attributes) {
    const raw = values[attr.key];

    if (attr.type === "boolean") continue; // luôn hợp lệ (không chọn = bỏ qua)

    if (isBlank(raw)) {
      if (attr.required) errors[attr.key] = `${attr.name} là bắt buộc`;
      continue;
    }

    const text = String(raw).trim();
    if (attr.type === "text" && text.length > 200) {
      errors[attr.key] = `${attr.name} không được quá 200 ký tự`;
    } else if (attr.type === "number") {
      const parsed = Number(text.replace(",", "."));
      if (!Number.isFinite(parsed)) errors[attr.key] = `${attr.name} phải là số`;
      else if (parsed < 0) errors[attr.key] = `${attr.name} không được âm`;
    } else if (attr.type === "select" && !attr.options?.includes(text)) {
      errors[attr.key] = `${attr.name} phải chọn một giá trị trong danh sách`;
    }
  }

  return errors;
};

/** Giá trị form -> payload gửi server: bỏ ô trống, ép số, giữ boolean */
export const specsToPayload = (
  attributes: CategoryAttribute[],
  values: SpecFormValues,
): Record<string, SpecValue> => {
  const payload: Record<string, SpecValue> = {};

  for (const attr of attributes) {
    const raw = values[attr.key];

    if (attr.type === "boolean") {
      if (typeof raw === "boolean") payload[attr.key] = raw;
      else if (attr.required) payload[attr.key] = false;
      continue;
    }

    if (isBlank(raw)) continue;
    const text = String(raw).trim();
    payload[attr.key] = attr.type === "number" ? Number(text.replace(",", ".")) : text;
  }

  return payload;
};
