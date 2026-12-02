import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { shopApi } from "@/api/shopApi";
import { isNotFoundError } from "@/utils/httpError";
import { toApiParams, type ShopState } from "@/utils/shopParams";

/** 404 (vd slug danh mục sai) thì thử lại cũng vô ích */
const retry = (failureCount: number, error: unknown) =>
  !isNotFoundError(error) && failureCount < 1;

/** Danh mục: gần như không đổi nên cache lâu (dùng cho ô danh mục phía trên và sidebar) */
export const useCategoriesQuery = () =>
  useQuery({
    queryKey: ["shop", "categories"],
    queryFn: shopApi.getCategories,
    staleTime: 10 * 60_000,
  });

/**
 * Dữ liệu sidebar (thương hiệu, giá, thông số + số lượng). Cache theo danh mục:
 * lần đầu vào danh mục mới thì tải, quay lại danh mục đã xem thì hiện ngay.
 * Không giữ dữ liệu của danh mục trước để tránh hiện nhầm thông số của danh mục khác.
 */
export const useFiltersQuery = (category: string | null) =>
  useQuery({
    queryKey: ["shop", "filters", category ?? "all"],
    queryFn: () => shopApi.getFilters(category ?? undefined),
    retry,
  });

/** Danh sách sản phẩm: giữ kết quả cũ trong lúc tải kết quả mới để lưới không nháy. */
export const useProductsQuery = (state: ShopState) => {
  const queryString = toApiParams(state).toString();

  return useQuery({
    queryKey: ["shop", "products", queryString],
    queryFn: () => shopApi.getProducts(new URLSearchParams(queryString)),
    placeholderData: keepPreviousData,
    retry,
  });
};
