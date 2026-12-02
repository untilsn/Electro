import type { Category, CategoryPayload } from "@/types/category";
import type { CategoryFormValues } from "@/validator/categoryValidator";

export const EMPTY_ATTRIBUTE: CategoryFormValues["attributes"][number] = {
  name: "",
  key: "",
  type: "text",
  unit: "",
  options: [],
  ranges: [],
  required: false,
  filterable: false,
};

export const emptyFormValues = (nextOrder = 0): CategoryFormValues => ({
  name: "",
  slug: "",
  description: "",
  order: nextOrder,
  isActive: true,
  attributes: [],
});

export const categoryToFormValues = (category: Category): CategoryFormValues => ({
  name: category.name,
  slug: category.slug,
  description: category.description ?? "",
  order: category.order,
  isActive: category.isActive,
  attributes: category.attributes.map((attribute) => ({
    name: attribute.name,
    key: attribute.key,
    type: attribute.type,
    unit: attribute.unit ?? "",
    options: attribute.options ?? [],
    ranges: (attribute.ranges ?? []).map((range) => ({
      label: range.label ?? "",
      min: range.min,
      max: range.max,
    })),
    required: attribute.required,
    filterable: attribute.filterable,
  })),
});

/** Chỉ gửi những field mà server nhận cho từng kiểu thuộc tính (server cũng tự bỏ field thừa) */
export const formValuesToPayload = (values: CategoryFormValues): CategoryPayload => ({
  name: values.name,
  ...(values.slug ? { slug: values.slug } : {}),
  description: values.description,
  order: values.order,
  isActive: values.isActive,
  attributes: values.attributes.map((attribute) => ({
    name: attribute.name,
    key: attribute.key,
    type: attribute.type,
    required: attribute.required,
    filterable: attribute.filterable,
    ...(attribute.type === "select" ? { options: attribute.options } : {}),
    ...(attribute.type === "number"
      ? {
          ...(attribute.unit ? { unit: attribute.unit } : {}),
          ranges: (attribute.ranges ?? [])
            .filter((range) => range.min !== undefined || range.max !== undefined)
            .map((range) => ({
              ...(range.label ? { label: range.label } : {}),
              ...(range.min !== undefined ? { min: range.min } : {}),
              ...(range.max !== undefined ? { max: range.max } : {}),
            })),
        }
      : {}),
  })),
});
