import type { ProductVariantItem } from "@/types/shop";

/** Lựa chọn hiện tại của người mua: { "Màu sắc": "Bạc", "Dung lượng": "256GB" } */
export type Selection = Record<string, string>;

const sameAttributes = (a: Record<string, string>, b: Record<string, string>) => {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => a[key] === b[key]);
};

/** Mặc định chọn phiên bản đầu tiên còn hàng (không có thì phiên bản đầu tiên). */
export const getInitialSelection = (variants: ProductVariantItem[]): Selection => {
  const variant = variants.find((item) => item.stock > 0) ?? variants[0];
  return variant ? { ...variant.attributes } : {};
};

/** Variant ứng với lựa chọn hiện tại (sản phẩm không phân loại: lựa chọn rỗng -> variant mặc định). */
export const findVariant = (variants: ProductVariantItem[], selection: Selection) =>
  variants.find((variant) => sameAttributes(variant.attributes, selection)) ?? null;

/**
 * Chọn một giá trị của một nhóm. Không phải tổ hợp nào cũng tồn tại (vd Xanh chỉ có 256GB),
 * nên nếu tổ hợp mới không có thì chuyển sang variant gần nhất chứa giá trị vừa chọn
 * (giữ được nhiều lựa chọn khác nhất, ưu tiên còn hàng). Nhờ vậy người mua không bao giờ rơi vào tổ hợp không tồn tại.
 */
export const selectOption = (
  variants: ProductVariantItem[],
  selection: Selection,
  name: string,
  value: string,
): Selection => {
  const candidates = variants.filter((variant) => variant.attributes[name] === value);
  if (candidates.length === 0) return selection;

  const keptCount = (variant: ProductVariantItem) =>
    Object.entries(selection).filter(([key, current]) => key !== name && variant.attributes[key] === current).length;

  const best = [...candidates].sort(
    (a, b) => keptCount(b) - keptCount(a) || Number(b.stock > 0) - Number(a.stock > 0),
  )[0];

  return { ...best.attributes };
};

/** Giá trị này đã hết hàng chưa, xét trong các lựa chọn khác đang chọn (không có tổ hợp tương thích thì xét mọi variant có giá trị đó). */
export const isOptionSoldOut = (
  variants: ProductVariantItem[],
  selection: Selection,
  name: string,
  value: string,
) => {
  const withValue = variants.filter((variant) => variant.attributes[name] === value);
  const compatible = withValue.filter((variant) =>
    Object.entries(selection).every(([key, current]) => key === name || variant.attributes[key] === current),
  );
  return (compatible.length ? compatible : withValue).every((variant) => variant.stock <= 0);
};

/** Ảnh của sản phẩm + ảnh riêng của các variant (nếu có), không trùng. */
export const buildGallery = (images: string[], variants: ProductVariantItem[]) => [
  ...new Set([...images, ...variants.map((variant) => variant.image).filter((url): url is string => Boolean(url))]),
];

/** "Bạc / 256GB" (chuỗi rỗng với variant mặc định) */
export const getVariantLabel = (variant: ProductVariantItem | null) =>
  variant ? Object.values(variant.attributes).join(" / ") : "";

/** Giới hạn số lượng mỗi lần thêm vào giỏ */
export const MAX_QUANTITY = 10;

/** Số lượng hợp lệ: từ 1 tới min(tồn kho, giới hạn mỗi lần). Hết hàng vẫn trả 1 (nút bị khóa). */
export const clampQuantity = (quantity: number, stock: number) =>
  Math.max(1, Math.min(quantity, stock, MAX_QUANTITY));
