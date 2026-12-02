import { useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";

import AppBreadcrumb from "@/components/common/AppBreadcrumb";
import { Button } from "@/components/ui/button";
import { useAddToCart } from "@/hooks/useCart";
import { useProductActions } from "@/hooks/useProductActions";
import { PATHS } from "@/routers/paths";
import type { Product } from "@/types/product";
import type { ProductDetail } from "@/types/shop";
import { isNotFoundError } from "@/utils/httpError";
import {
  buildGallery,
  clampQuantity,
  findVariant,
  getInitialSelection,
  getVariantLabel,
  selectOption,
} from "@/utils/variants";

import ProductDetailSkeleton from "./components/ProductDetailSkeleton";
import ProductGallery from "./components/ProductGallery";
import ProductSummary from "./components/ProductSummary";
import ProductTabs from "./components/ProductTabs";
import RelatedProducts from "./components/RelatedProducts";
import { useProductQuery } from "./hooks/useProductDetail";
import { isTabValue, type TabValue } from "./tabs";

/** Phần nội dung khi đã có dữ liệu. Giữ state chọn phiên bản / số lượng; cha dùng key = id để đổi sản phẩm thì đặt lại. */
const ProductDetailView = ({ product }: { product: ProductDetail }) => {
  const [selection, setSelection] = useState(() => getInitialSelection(product.variants));
  const [quantity, setQuantity] = useState(1);
  const [searchParams, setSearchParams] = useSearchParams();
  const tabsRef = useRef<HTMLDivElement>(null);

  const { isFavorite, toggleFavorite } = useProductActions();
  const { addToCart: addToCartRequest, isPending: isAddingToCart } = useAddToCart();

  const variant = findVariant(product.variants, selection);
  const gallery = useMemo(() => buildGallery(product.images, product.variants), [product.images, product.variants]);

  // Tab nằm trên URL (?tab=reviews) để chia sẻ / quay lại được. Chưa chọn: có đánh giá thì mở Đánh giá, không thì mở Thông số.
  const requestedTab = searchParams.get("tab");
  const tab: TabValue = isTabValue(requestedTab) ? requestedTab : product.ratingCount > 0 ? "reviews" : "specs";

  const changeTab = (value: TabValue) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("tab", value);
        return next;
      },
      { replace: true, preventScrollReset: true },
    );

  const showReviews = () => {
    changeTab("reviews");
    tabsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const addToCart = () => {
    if (!variant) return;

    addToCartRequest({
      target: { variantId: variant.id },
      quantity: clampQuantity(quantity, variant.stock),
      name: product.name,
      label: getVariantLabel(variant),
    });
  };

  // Yêu thích hiện chỉ cần id sản phẩm
  const cardProduct: Product = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    category: product.category.name,
    image: product.thumbnail,
    price: product.listPrice,
    rating: product.ratingAverage,
    reviewCount: product.ratingCount,
  };

  return (
    <>
      <AppBreadcrumb
        items={[
          { label: "Trang chủ", to: PATHS.home },
          { label: "Cửa hàng", to: PATHS.shop },
          { label: product.category.name, to: `${PATHS.shop}?category=${product.category.slug}` },
          { label: product.name },
        ]}
      />

      <div className="container py-8 md:py-10">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <ProductGallery
            images={gallery}
            alt={product.name}
            variantImage={variant?.image}
            discountPercent={variant?.discountPercent ?? 0}
            isHot={product.isHot}
          />

          <ProductSummary
            product={product}
            variant={variant}
            selection={selection}
            onSelectOption={(name, value) => setSelection((current) => selectOption(product.variants, current, name, value))}
            quantity={quantity}
            onQuantityChange={setQuantity}
            onAddToCart={addToCart}
            isAddingToCart={isAddingToCart}
            isFavorite={isFavorite(product.id)}
            onToggleFavorite={() => toggleFavorite(cardProduct)}
            onShowReviews={showReviews}
          />
        </div>

        <div ref={tabsRef} className="mt-12 scroll-mt-28">
          <ProductTabs product={product} value={tab} onValueChange={changeTab} />
        </div>

        <RelatedProducts product={product} />
      </div>
    </>
  );
};

const ProductDetailPage = () => {
  const { slug = "" } = useParams();
  const query = useProductQuery(slug);

  if (query.isPending) {
    return (
      <>
        <AppBreadcrumb items={[{ label: "Trang chủ", to: PATHS.home }, { label: "Cửa hàng", to: PATHS.shop }]} />
        <ProductDetailSkeleton />
      </>
    );
  }

  if (query.isError) {
    const notFound = isNotFoundError(query.error);

    return (
      <>
        <AppBreadcrumb items={[{ label: "Trang chủ", to: PATHS.home }, { label: "Cửa hàng", to: PATHS.shop }]} />
        <div className="container flex flex-col items-center gap-3 py-20 text-center">
          <p className="text-xl font-semibold text-gray-800">
            {notFound ? "Không tìm thấy sản phẩm" : "Không tải được sản phẩm"}
          </p>
          <p className="font-light text-gray-500">
            {notFound ? "Sản phẩm có thể đã ngừng bán hoặc đường dẫn không đúng." : "Kiểm tra kết nối rồi thử lại."}
          </p>
          {notFound ? (
            <Button asChild className="mt-2 rounded-full px-6">
              <Link to={PATHS.shop}>Xem cửa hàng</Link>
            </Button>
          ) : (
            <Button onClick={() => query.refetch()} className="mt-2 rounded-full px-6">
              Thử lại
            </Button>
          )}
        </div>
      </>
    );
  }

  return <ProductDetailView key={query.data.id} product={query.data} />;
};

export default ProductDetailPage;
