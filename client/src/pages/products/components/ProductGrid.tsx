import { PackageIcon } from "@phosphor-icons/react";

import ProductCard from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { useProductActions } from "@/hooks/useProductActions";
import { cn } from "@/lib/utils";
import type { ProductListItem } from "@/types/shop";
import { toCardProduct } from "@/utils/shop";
import { SHOP_PAGE_SIZE } from "@/utils/shopParams";

import ProductCardSkeleton from "./ProductCardSkeleton";

export type GridColumns = 2 | 3 | 4;

// Class phải viết đầy đủ để Tailwind nhận ra
const COLUMN_CLASS: Record<GridColumns, string> = {
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
};

interface ProductGridProps {
  products: ProductListItem[] | undefined;
  columns: GridColumns;
  /** Đang tải lần đầu (chưa có dữ liệu để hiển thị) */
  loading: boolean;
  /** Đang tải lại nhưng vẫn còn kết quả cũ: làm mờ lưới */
  refreshing: boolean;
  /** Có điều kiện lọc nào đang áp dụng (để gợi ý "Xóa bộ lọc" khi không có kết quả) */
  hasFilters: boolean;
  onClearFilters: () => void;
}

const ProductGrid = ({
  products,
  columns,
  loading,
  refreshing,
  hasFilters,
  onClearFilters,
}: ProductGridProps) => {
  const { isFavorite, toggleFavorite, addToCart } = useProductActions();
  const gridClass = cn("grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3", COLUMN_CLASS[columns]);

  if (loading) {
    return (
      <div className={gridClass} aria-busy="true" aria-label="Đang tải sản phẩm">
        {Array.from({ length: SHOP_PAGE_SIZE }, (_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (!products?.length) {
    return (
      <div className="flex flex-col items-center gap-3 border border-dashed border-border px-4 py-16 text-center">
        <PackageIcon className="size-12 text-gray-400" aria-hidden="true" />
        <p className="text-lg font-semibold text-gray-800">Không tìm thấy sản phẩm phù hợp</p>
        <p className="max-w-sm text-sm font-light text-gray-500">
          Thử bỏ bớt điều kiện lọc hoặc tìm với từ khóa khác.
        </p>
        {hasFilters && (
          <Button onClick={onClearFilters} className="mt-2 rounded-full px-6">
            Xóa bộ lọc
          </Button>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(gridClass, "transition-opacity duration-200", refreshing && "opacity-50")}
      aria-busy={refreshing}
    >
      {products.map((item) => {
        const product = toCardProduct(item);

        return (
          <ProductCard
            key={product.id}
            product={product}
            isFavorite={isFavorite(product.id)}
            onToggleFavorite={toggleFavorite}
            // Sản phẩm nhiều phân loại: server trả VARIANT_REQUIRED -> tự chuyển tới trang chi tiết để chọn
            onAddToCart={addToCart}
          />
        );
      })}
    </div>
  );
};

export default ProductGrid;
