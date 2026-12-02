import { Link } from "react-router-dom";

import ImageWithFallback from "@/components/common/ImageWithFallback";
import { PATHS } from "@/routers/paths";
import type { ChatbotProduct } from "@/types/chatbot";
import { formatCurrency } from "@/utils/format";

interface ChatbotProductCardProps {
  product: ChatbotProduct;
}

/** Thẻ sản phẩm nhỏ trong khung chat: ảnh, tên, giá, tình trạng; bấm để mở trang chi tiết */
export default function ChatbotProductCard({ product }: ChatbotProductCardProps) {
  const hasRange = product.maxPrice > product.minPrice;
  const onSale =
    product.bestDiscountPercent > 0 &&
    product.listPrice !== null &&
    product.listPrice > product.minPrice;

  return (
    <Link
      to={`${PATHS.shop}/${encodeURIComponent(product.slug)}`}
      className="flex gap-3 border border-border bg-white p-2.5 transition-colors outline-none hover:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <ImageWithFallback
        src={product.image}
        alt={product.name}
        className="size-16 shrink-0 bg-gray-100 object-contain"
        fallbackClassName="size-16 shrink-0"
      />

      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm leading-snug font-medium text-gray-800">
          {product.name}
        </p>

        <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm">
          <span className="font-semibold text-primary-dark">
            {hasRange && "Từ "}
            {formatCurrency(product.minPrice)}
          </span>
          {onSale && (
            <>
              <span className="text-xs text-gray-500 line-through">
                {formatCurrency(product.listPrice ?? 0)}
              </span>
              <span className="text-xs font-medium text-danger">
                -{product.bestDiscountPercent}%
              </span>
            </>
          )}
        </p>

        <p className="mt-0.5 text-xs text-gray-600">
          {product.inStock ? "Còn hàng" : <span className="text-danger">Hết hàng</span>}
          {product.ratingCount > 0 &&
            ` · ${product.ratingAverage.toFixed(1)}★ (${product.ratingCount})`}
        </p>
      </div>
    </Link>
  );
}
