import { HeartIcon, ShoppingCartIcon } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import ImageWithFallback from "@/components/common/ImageWithFallback";
import RatingStars from "@/components/common/RatingStars";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/product";
import { formatCurrency, getDiscountPercent } from "@/utils/format";

interface ProductCardProps {
  product: Product;
  isFavorite?: boolean;
  onToggleFavorite?: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
  className?: string;
}

// Thiết bị cảm ứng không có hover => luôn hiện nút để vẫn bấm được
const TOUCH_VISIBLE =
  "[@media(hover:none)]:translate-x-0 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100";

// Nút ở đáy ảnh: trượt từ dưới lên khi hover
const ACTION_BUTTON =
  "absolute inset-x-0 bottom-0 z-10 h-10 w-full translate-y-full bg-gray-800 text-white transition-all duration-300 ease-out hover:bg-primary hover:text-primary-foreground sm:h-11 group-focus-within:translate-y-0 group-hover:translate-y-0";

const ProductCard = ({
  product,
  isFavorite = false,
  onToggleFavorite,
  onAddToCart,
  className,
}: ProductCardProps) => {
  const {
    name,
    slug,
    category,
    image,
    price,
    salePrice,
    rating,
    reviewCount,
    label,
    priceFrom,
    outOfStock,
  } = product;

  const detailUrl = `/shop/${slug}`;
  const hasSale = salePrice != null && salePrice < price;
  const discount = hasSale ? getDiscountPercent(price, salePrice) : 0;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col border border-border bg-card transition-shadow duration-300 hover:shadow-item",
        className,
      )}
    >
      {/* ---------- Khu vực ảnh ---------- */}
      <div className="relative aspect-square overflow-hidden bg-white">
        <Link to={detailUrl} tabIndex={-1} aria-hidden="true" className="block size-full">
          <ImageWithFallback
            src={image}
            className="size-full object-contain p-6 transition-transform duration-500 group-hover:scale-105"
            fallbackClassName="p-0"
          />
        </Link>

        {/* Nhãn góc trái */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {label && (
            <Badge className="border-transparent px-2.5 py-1 text-xs font-semibold">{label}</Badge>
          )}
          {outOfStock && (
            <Badge className="border-transparent bg-gray-800 px-2.5 py-1 text-xs font-semibold text-white">
              Hết hàng
            </Badge>
          )}
          {discount > 0 && (
            <Badge className="border-transparent bg-danger-hover px-2.5 py-1 text-xs font-semibold text-white">
              -{discount}%
            </Badge>
          )}
        </div>

        {/* Yêu thích: trượt vào từ phải khi hover */}
        <button
          type="button"
          onClick={() => onToggleFavorite?.(product)}
          aria-label={isFavorite ? `Bỏ yêu thích ${name}` : `Yêu thích ${name}`}
          aria-pressed={isFavorite}
          className={cn(
            "absolute top-3 right-3 z-10 flex size-9 translate-x-[150%] items-center justify-center rounded-full bg-gray-800 text-white opacity-0 shadow-md transition-all duration-300 ease-out outline-none hover:bg-primary hover:text-primary-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50",
            "group-focus-within:translate-x-0 group-focus-within:opacity-100 group-hover:translate-x-0 group-hover:opacity-100",
            isFavorite && "translate-x-0 bg-primary text-primary-foreground opacity-100",
            TOUCH_VISIBLE,
          )}
        >
          <HeartIcon
            className="size-4.5"
            weight={isFavorite ? "fill" : "regular"}
            aria-hidden="true"
          />
        </button>

        {/* Chỉ còn nút thêm vào giỏ (đã bỏ "Xem chi tiết": bấm ảnh / tên để mở trang chi tiết) */}
        {onAddToCart && (
          <Button
            type="button"
            onClick={() => onAddToCart(product)}
            disabled={outOfStock}
            className={cn(ACTION_BUTTON, TOUCH_VISIBLE)}
          >
            <ShoppingCartIcon aria-hidden="true" />
            {outOfStock ? "Hết hàng" : "Thêm vào giỏ"}
          </Button>
        )}
      </div>

      {/* ---------- Thông tin ---------- */}
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        {/* Danh mục: 1 dòng, dài quá thì cắt "..." */}
        <p title={category} className="truncate text-xs font-extralight text-gray-500">
          {category}
        </p>

        {/* Tên: luôn chiếm đúng 2 dòng (h-10) => thẻ ngắn/dài đều thẳng hàng; dài quá cắt "..." và có tooltip */}
        <h3 className="h-10 text-[15px] leading-5 font-medium text-gray-800">
          <Link
            to={detailUrl}
            title={name}
            className="line-clamp-2 transition-colors hover:text-primary focus-visible:text-primary focus-visible:outline-none"
          >
            {name}
          </Link>
        </h3>

        <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2">
          <span className="text-base font-bold text-primary">
            {priceFrom && <span className="mr-1 text-xs font-normal text-gray-500">Từ</span>}
            {formatCurrency(hasSale ? salePrice : price)}
          </span>
          {hasSale && (
            <span className="text-sm text-gray-500 line-through">
              <span className="sr-only">Giá gốc </span>
              {formatCurrency(price)}
            </span>
          )}
        </div>

        <RatingStars rating={rating} reviewCount={reviewCount} className="mt-auto pt-1" />
      </div>
    </article>
  );
};

export default ProductCard;
