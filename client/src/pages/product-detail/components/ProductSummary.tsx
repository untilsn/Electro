import { ArrowCounterClockwiseIcon, HeartIcon, ShieldCheckIcon, ShoppingCartIcon, TruckIcon } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import RatingStars from "@/components/common/RatingStars";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PATHS } from "@/routers/paths";
import type { ProductDetail, ProductVariantItem } from "@/types/shop";
import { formatCurrency } from "@/utils/format";
import { getStockLabel } from "@/utils/shop";
import { clampQuantity, MAX_QUANTITY, type Selection } from "@/utils/variants";

import QuantityInput from "./QuantityInput";
import VariantSelector from "./VariantSelector";

const PERKS = [
  { Icon: TruckIcon, text: "Giao hàng nhanh toàn quốc" },
  { Icon: ArrowCounterClockwiseIcon, text: "Đổi trả trong 7 ngày" },
  { Icon: ShieldCheckIcon, text: "Bảo hành chính hãng" },
];

interface ProductSummaryProps {
  product: ProductDetail;
  /** Phiên bản đang chọn; null nếu tổ hợp không tồn tại (không xảy ra khi chọn qua selectOption) */
  variant: ProductVariantItem | null;
  selection: Selection;
  onSelectOption: (name: string, value: string) => void;
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  onAddToCart: () => void;
  /** Đang gửi yêu cầu thêm vào giỏ: khóa nút để không thêm trùng khi bấm nhanh */
  isAddingToCart?: boolean;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onShowReviews: () => void;
}

const ProductSummary = ({
  product,
  variant,
  selection,
  onSelectOption,
  quantity,
  onQuantityChange,
  onAddToCart,
  isAddingToCart = false,
  isFavorite,
  onToggleFavorite,
  onShowReviews,
}: ProductSummaryProps) => {
  const stock = variant?.stock ?? 0;
  const soldOut = stock <= 0;
  const hasOptions = product.variantOptions.length > 0;
  const onSale = (variant?.discountPercent ?? 0) > 0;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="mb-2 text-sm">
          <Link
            to={`${PATHS.shop}?category=${product.category.slug}`}
            className="font-light text-gray-500 transition-colors hover:text-primary"
          >
            {product.category.name}
          </Link>
        </p>
        <h1 className="text-2xl leading-tight font-bold text-gray-800 md:text-3xl">{product.name}</h1>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <RatingStars rating={product.ratingAverage} />
        <button
          type="button"
          onClick={onShowReviews}
          className="text-sm font-light text-gray-500 underline-offset-2 transition-colors hover:text-primary hover:underline"
        >
          {product.ratingCount > 0 ? `${product.ratingCount} đánh giá` : "Chưa có đánh giá"}
        </button>
      </div>

      {/* Giá của phiên bản đang chọn */}
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-3xl font-bold text-primary-dark">
          {formatCurrency(variant?.salePrice ?? product.minPrice)}
        </span>
        {onSale && variant && (
          <>
            <span className="text-lg font-light text-gray-500 line-through">{formatCurrency(variant.price)}</span>
            <span className="bg-destructive px-2 py-0.5 text-sm font-semibold text-white">
              -{variant.discountPercent}%
            </span>
          </>
        )}
      </div>

      {product.description && (
        <p className="line-clamp-3 font-light whitespace-pre-line text-gray-600">{product.description}</p>
      )}

      {hasOptions && (
        <VariantSelector
          options={product.variantOptions}
          variants={product.variants}
          selection={selection}
          onSelect={onSelectOption}
        />
      )}

      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="font-light text-gray-500">Tình trạng:</dt>
        <dd className={cn("font-medium", soldOut ? "text-destructive" : stock <= 5 ? "text-primary-dark" : "text-green-700")}>
          {getStockLabel(stock)}
        </dd>
        {variant && (
          <>
            <dt className="font-light text-gray-500">Mã SKU:</dt>
            <dd className="text-gray-800">{variant.sku}</dd>
          </>
        )}
        <dt className="font-light text-gray-500">Thương hiệu:</dt>
        <dd>
          <Link
            to={`${PATHS.shop}?brand=${product.brand.slug}`}
            className="text-gray-800 transition-colors hover:text-primary"
          >
            {product.brand.name}
          </Link>
        </dd>
      </dl>

      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
        <QuantityInput
          value={clampQuantity(quantity, stock)}
          max={Math.min(stock, MAX_QUANTITY)}
          onChange={onQuantityChange}
          disabled={soldOut}
        />

        <Button
          type="button"
          size="lg"
          onClick={onAddToCart}
          disabled={soldOut || !variant || isAddingToCart}
          className="h-10 flex-1 rounded-full px-8 sm:flex-none"
        >
          <ShoppingCartIcon aria-hidden="true" />
          {soldOut ? "Hết hàng" : "Thêm vào giỏ"}
        </Button>

        <button
          type="button"
          onClick={onToggleFavorite}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? "Bỏ khỏi yêu thích" : "Thêm vào yêu thích"}
          className={cn(
            "flex size-10 items-center justify-center rounded-full border border-border bg-white transition-colors hover:border-primary hover:text-primary",
            isFavorite ? "text-destructive" : "text-gray-600",
          )}
        >
          <HeartIcon className="size-5" weight={isFavorite ? "fill" : "regular"} aria-hidden="true" />
        </button>
      </div>

      <ul className="grid gap-2 border-t border-border pt-5 text-sm text-gray-600 sm:grid-cols-3">
        {PERKS.map(({ Icon, text }) => (
          <li key={text} className="flex items-center gap-2 font-light">
            <Icon className="size-5 shrink-0 text-primary-dark" aria-hidden="true" />
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ProductSummary;
