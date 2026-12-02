import { useQuery } from "@tanstack/react-query";

import { shopApi } from "@/api/shopApi";
import type { SortValue } from "@/utils/shopParams";
import { toCardProduct } from "@/utils/shop";

/** Điều kiện lấy sản phẩm cho các khối ở trang chủ (cùng tên tham số với GET /api/products) */
export interface HomeProductQuery {
  sort: SortValue;
  /** Slug danh mục; bỏ trống = tất cả */
  category?: string;
  /** Chỉ lấy sản phẩm đang giảm giá */
  onSale?: boolean;
  limit: number;
}

const toSearchParams = ({ sort, category, onSale, limit }: HomeProductQuery) => {
  const params = new URLSearchParams({ sort, limit: String(limit), page: "1" });
  if (category) params.set("category", category);
  if (onSale) params.set("onSale", "true");
  return params;
};

/**
 * Sản phẩm cho một khối ở trang chủ, đã chuyển sang dạng ProductCard.
 * Cache 5 phút: chuyển tab qua lại không gọi lại API, vào lại trang chủ cũng hiện ngay.
 */
export const useHomeProducts = (query: HomeProductQuery) => {
  const queryString = toSearchParams(query).toString();

  return useQuery({
    queryKey: ["home", "products", queryString],
    queryFn: async () => {
      const { data } = await shopApi.getProducts(new URLSearchParams(queryString));
      return data.map(toCardProduct);
    },
    staleTime: 5 * 60_000,
  });
};
