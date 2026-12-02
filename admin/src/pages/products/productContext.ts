import { useOutletContext } from "react-router-dom";

import type { ProductDetail } from "@/types/product";

export interface ProductContext {
  product: ProductDetail;
}

/** Sản phẩm đang xem – do ProductDetailLayout tải và chia sẻ cho các trang con */
export const useProductContext = () => useOutletContext<ProductContext>();
