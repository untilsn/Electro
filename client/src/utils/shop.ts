import type { Product } from "@/types/product";
import type { ProductListItem, SpecificationItem } from "@/types/shop";

/**
 * Id này là id sản phẩm trong database (ObjectId)? Sản phẩm mẫu ở trang chủ dùng id số (1, 2...)
 * nên chưa có trong database và chưa thêm được vào giỏ hàng.
 */
export const isProductId = (id: string | number) => /^[0-9a-f]{24}$/i.test(String(id));

/** Sản phẩm từ API -> dữ liệu cho ProductCard */
export const toCardProduct = (item: ProductListItem): Product => {
  const onSale = item.listPrice > item.minPrice;

  return {
    id: item.id,
    name: item.name,
    slug: item.slug,
    category: item.category.name,
    image: item.thumbnail,
    price: item.listPrice,
    salePrice: onSale ? item.minPrice : null,
    rating: item.ratingAverage,
    reviewCount: item.ratingCount,
    featured: item.isHot,
    label: item.isHot ? "Hot" : undefined,
    priceFrom: item.maxPrice > item.minPrice,
    outOfStock: item.totalStock <= 0,
  };
};

const numberFormatter = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });

/** 500000 -> "500 nghìn", 12500000 -> "12,5 triệu", 2000000000 -> "2 tỷ" */
export const formatCompactVnd = (value: number) => {
  if (value >= 1e9) return `${numberFormatter.format(value / 1e9)} tỷ`;
  if (value >= 1e6) return `${numberFormatter.format(value / 1e6)} triệu`;
  if (value >= 1e3) return `${numberFormatter.format(value / 1e3)} nghìn`;
  return `${value}`;
};

/** (10e6, 30e6) -> "10 – 30 triệu"; (null, 5e6) -> "Dưới 5 triệu"; (30e6, null) -> "Trên 30 triệu" */
export const formatPriceRange = (min: number | null, max: number | null) => {
  if (min === null && max === null) return "";
  if (min === null) return `Dưới ${formatCompactVnd(max as number)}`;
  if (max === null) return `Trên ${formatCompactVnd(min)}`;

  const [minText, maxText] = [formatCompactVnd(min), formatCompactVnd(max)];
  // Cùng đơn vị thì chỉ ghi đơn vị một lần: "10 – 30 triệu"
  const [minUnit, maxUnit] = [minText.split(" ")[1], maxText.split(" ")[1]];
  return minUnit && minUnit === maxUnit
    ? `${minText.split(" ")[0]} – ${maxText}`
    : `${minText} – ${maxText}`;
};

/** Các mức giá gợi ý dạng ô tích: [từ, đến] (null = không giới hạn) */
const PRICE_PRESETS: ReadonlyArray<readonly [number | null, number | null]> = [
  [null, 500_000],
  [500_000, 2_000_000],
  [2_000_000, 5_000_000],
  [5_000_000, 10_000_000],
  [10_000_000, 20_000_000],
  [20_000_000, 30_000_000],
  [30_000_000, null],
];

/** Chỉ giữ các mức giá có giao với khoảng giá thực tế của danh mục. */
export const getPricePresets = (price: { min: number; max: number } | null) =>
  PRICE_PRESETS.filter(([from, to]) => {
    if (!price) return true;
    return (to === null || price.min <= to) && (from === null || price.max >= from);
  }).map(([from, to]) => ({ min: from, max: to, label: formatPriceRange(from, to) }));

const specNumberFormatter = new Intl.NumberFormat("vi-VN");

/** Giá trị thông số để hiển thị: true -> "Có", 6.3 + "inch" -> "6,3 inch" */
export const formatSpecValue = ({ value, unit }: Pick<SpecificationItem, "value" | "unit">) => {
  if (typeof value === "boolean") return value ? "Có" : "Không";
  if (typeof value === "number") return `${specNumberFormatter.format(value)}${unit ? ` ${unit}` : ""}`;
  return value;
};

/** Mô tả tình trạng kho cho người mua */
export const getStockLabel = (stock: number) =>
  stock <= 0 ? "Hết hàng" : stock <= 5 ? `Chỉ còn ${stock} sản phẩm` : "Còn hàng";
