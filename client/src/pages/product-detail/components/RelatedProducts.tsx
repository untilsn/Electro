import SectionHeading from "@/components/common/SectionHeading";
import ProductCarousel from "@/components/product/ProductCarousel";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProductDetail } from "@/types/shop";
import { toCardProduct } from "@/utils/shop";

import { RELATED_PRODUCTS_LIMIT, useRelatedProductsQuery } from "../hooks/useProductDetail";

/** "Sản phẩm liên quan" dưới tab chi tiết: cùng danh mục, dạng carousel dùng lại ProductCard */
const RelatedProducts = ({ product }: { product: ProductDetail }) => {
  const { data, isPending } = useRelatedProductsQuery(product.category.slug, product.id);

  // Lỗi hoặc không có sản phẩm nào khác trong danh mục: ẩn hẳn mục này
  if (!isPending && !data?.length) return null;

  return (
    <section aria-label="Sản phẩm liên quan" className="mt-16">
      <SectionHeading
        as="h2"
        title="Sản phẩm liên quan"
        subtitle={`Các sản phẩm khác trong danh mục ${product.category.name}`}
        className="mb-6"
      />

      {isPending ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4" aria-busy="true">
          {Array.from({ length: Math.min(4, RELATED_PRODUCTS_LIMIT) }, (_, index) => (
            <Skeleton key={index} className="aspect-[3/4] w-full" />
          ))}
        </div>
      ) : (
        <ProductCarousel products={data!.map(toCardProduct)} />
      )}
    </section>
  );
};

export default RelatedProducts;
