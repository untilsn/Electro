import { Button } from "@/components/ui/button";
import ProductCarousel from "@/components/product/ProductCarousel";
import ProductCardSkeleton from "@/pages/products/components/ProductCardSkeleton";
import { useHomeProducts, type HomeProductQuery } from "@/hooks/useHomeProducts";
import { cn } from "@/lib/utils";

interface HomeProductCarouselProps {
  query: HomeProductQuery;
  /** Class cho từng thẻ, dùng chung cho carousel và khung chờ để số cột khớp nhau */
  itemClassName?: string;
}

const DEFAULT_ITEM_CLASS = "basis-1/2 md:basis-1/3 lg:basis-1/4";

/** Carousel sản phẩm lấy từ API, có khung chờ khi tải và nút thử lại khi lỗi */
const HomeProductCarousel = ({
  query,
  itemClassName = DEFAULT_ITEM_CLASS,
}: HomeProductCarouselProps) => {
  const { data, isPending, isError, refetch, isFetching } = useHomeProducts(query);

  if (isPending) {
    return (
      <div
        className="flex gap-4 overflow-hidden py-4"
        aria-busy="true"
        aria-label="Đang tải sản phẩm"
      >
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className={cn("min-w-0 shrink-0 grow-0", itemClassName)}>
            <ProductCardSkeleton />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <p className="font-light text-gray-500">Không tải được sản phẩm. Vui lòng thử lại.</p>
        <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
          Thử lại
        </Button>
      </div>
    );
  }

  return <ProductCarousel products={data} itemClassName={itemClassName} />;
};

export default HomeProductCarousel;
