import SectionHeading from "@/components/common/SectionHeading";
import ProductCard from "@/components/product/ProductCard";
import { DEAL_OF_THE_DAY, OUTLET_PRODUCTS } from "@/constants/dealConstant";
import { useProductActions } from "@/hooks/useProductActions";

import DealOfTheDayCard from "./DealOfTheDayCard";

/**
 * Dải nền riêng (bg-bg-page) nên tự có py; `mt-10` tạo khoảng cách với section phía trên
 * (các section khác trong HomePage chỉ dùng `pt`).
 */
const DealsSection = () => {
  const { isFavorite, toggleFavorite, addToCart } = useProductActions();

  return (
    <section aria-label="Ưu đãi và xả kho" className="mt-14 bg-bg-page py-14 lg:mt-20 lg:py-20">
      <div className="container">
        <SectionHeading
          title="Ưu Đãi & Xả Kho"
          subtitle="Ưu đãi trong ngày và nhiều hơn thế"
          className="mb-10 lg:mb-12"
        />

        {/* Mobile/tablet: thẻ deal chiếm cả hàng, 2 sản phẩm nằm dưới · Desktop: 2 + 1 + 1 cột */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <DealOfTheDayCard deal={DEAL_OF_THE_DAY} className="col-span-2" />

          {OUTLET_PRODUCTS.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isFavorite={isFavorite(product.id)}
              onToggleFavorite={toggleFavorite}
              onAddToCart={addToCart}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default DealsSection;
