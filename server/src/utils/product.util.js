import { generateSlug } from "./slug.util.js";

/** Giá sau giảm (VND, làm tròn số nguyên). Ví dụ 30.000.000 giảm 5% -> 28.500.000 */
export const computeSalePrice = (price, discountPercent = 0) =>
  Math.round((price * (100 - discountPercent)) / 100);

/** Variant mặc định = sản phẩm không có phân loại: attributes rỗng. */
export const isDefaultAttributes = (attributes) =>
  !attributes || Object.keys(attributes).length === 0;

/**
 * Khóa định danh tổ hợp lựa chọn của variant, không phân biệt hoa/thường và thứ tự key.
 * { "Dung lượng": "256GB", "Màu sắc": "Bạc" } -> "dung lượng:256gb|màu sắc:bạc"
 * Variant mặc định (không có lựa chọn) -> "default" (các khóa còn lại luôn chứa dấu ":").
 */
export const buildCombinationKey = (attributes) => {
  const key = Object.keys(attributes ?? {})
    .map((name) => `${name.toLowerCase()}:${String(attributes[name]).toLowerCase()}`)
    .sort()
    .join("|");
  return key || "default";
};

/** SKU tự sinh: slug sản phẩm + các lựa chọn. vd IPHONE-17-PRO-BAC-256GB; variant mặc định: IPHONE-17-PRO */
export const buildSku = (productSlug, attributes) =>
  generateSlug([productSlug, ...Object.values(attributes ?? {})].join(" "))
    .toUpperCase();
