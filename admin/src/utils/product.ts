import { LOW_STOCK } from "@/constants/productConstant";
import type { EntityRef, Product, Variant } from "@/types/product";
import { formatCurrency } from "@/utils/format";

export const refId = (ref: EntityRef | string | undefined | null): string => {
  if (!ref) return "";
  return typeof ref === "string" ? ref : (ref.id ?? ref._id ?? "");
};

export const refName = (ref: EntityRef | string | undefined | null): string => {
  if (!ref || typeof ref === "string") return "—";
  return ref.name;
};

/** "29.990.000 ₫" hoặc "29.990.000 ₫ – 36.490.000 ₫"; chưa có phân loại đang bán thì trả "Chưa có giá" */
export const priceRangeLabel = (product: Pick<Product, "minPrice" | "maxPrice">) => {
  const { minPrice, maxPrice } = product;
  if (minPrice == null || maxPrice == null) return "Chưa có giá";
  return minPrice === maxPrice
    ? formatCurrency(minPrice)
    : `${formatCurrency(minPrice)} – ${formatCurrency(maxPrice)}`;
};

export type StockTone = "success" | "warning" | "danger";

export const stockStatus = (stock: number): { label: string; tone: StockTone } => {
  if (stock <= 0) return { label: "Hết hàng", tone: "danger" };
  if (stock <= LOW_STOCK) return { label: "Sắp hết", tone: "warning" };
  return { label: "Còn hàng", tone: "success" };
};

/** Mô tả lựa chọn của phân loại: "Bạc · 256GB"; phân loại mặc định -> "Mặc định" */
export const variantLabel = (attributes: Variant["attributes"]) => {
  const values = Object.values(attributes ?? {});
  return values.length ? values.join(" · ") : "Mặc định";
};

/** Tên các lựa chọn (Màu sắc, Dung lượng...) theo thứ tự của phân loại đầu tiên có lựa chọn */
export const optionNamesOf = (variants: Variant[]): string[] => {
  const first = variants.find((variant) => Object.keys(variant.attributes ?? {}).length > 0);
  return first ? Object.keys(first.attributes) : [];
};

export const toNumber = (value: string | number | null | undefined): number => {
  if (typeof value === "number") return value;
  const parsed = Number(String(value ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
};

export const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};
