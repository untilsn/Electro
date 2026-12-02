import { useState } from "react";

import CarouselDots from "@/components/common/CarouselDots";
import ProductCard from "@/components/product/ProductCard";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { useProductActions } from "@/hooks/useProductActions";
import type { Product } from "@/types/product";

const ARROW_CLASS =
  "hidden size-10 border border-border bg-white text-gray-800 shadow-md transition-colors hover:bg-primary hover:text-primary-foreground disabled:hidden md:inline-flex";

interface ProductCarouselProps {
  products: Product[];
  /** Class cho từng thẻ (quyết định số thẻ hiển thị mỗi trang, ví dụ `basis-1/2 lg:basis-1/4`) */
  itemClassName?: string;
  className?: string;
}

const ProductCarousel = ({
  products,
  itemClassName = "basis-1/2 md:basis-1/3 lg:basis-1/4",
  className,
}: ProductCarouselProps) => {
  const [api, setApi] = useState<CarouselApi>();
  const { isFavorite, toggleFavorite, addToCart } = useProductActions();

  if (products.length === 0) {
    return (
      <p className="py-16 text-center font-light text-gray-500">
        Chưa có sản phẩm nào trong mục này.
      </p>
    );
  }

  return (
    <Carousel
      setApi={setApi}
      // "auto": mỗi lần trượt = đúng số thẻ đang hiển thị (số chấm = số trang)
      opts={{ align: "start", slidesToScroll: "auto" }}
      aria-label="Danh sách sản phẩm"
      className={className}
    >
      <div className="relative">
        {/* py-4 chừa chỗ cho bóng đổ khi hover (viewport của carousel có overflow-hidden) */}
        <CarouselContent className="py-4">
          {products.map((product) => (
            <CarouselItem key={product.id} className={itemClassName}>
              <ProductCard
                product={product}
                isFavorite={isFavorite(product.id)}
                onToggleFavorite={toggleFavorite}
                onAddToCart={addToCart}
              />
            </CarouselItem>
          ))}
        </CarouselContent>

        <CarouselPrevious className={`${ARROW_CLASS} -left-4`} />
        <CarouselNext className={`${ARROW_CLASS} -right-4`} />
      </div>

      <CarouselDots api={api} className="mt-6" />
    </Carousel>
  );
};

export default ProductCarousel;
