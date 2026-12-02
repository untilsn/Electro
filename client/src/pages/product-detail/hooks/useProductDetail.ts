import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { shopApi } from "@/api/shopApi";
import { isNotFoundError } from "@/utils/httpError";
import type { ReviewInput } from "@/types/shop";

export const REVIEWS_PAGE_SIZE = 5;
export const RELATED_PRODUCTS_LIMIT = 8;

export const productKey = (slug: string) => ["shop", "product", slug] as const;
const reviewsKey = (slug: string) => ["shop", "reviews", slug] as const;

export const useProductQuery = (slug: string) =>
  useQuery({
    queryKey: productKey(slug),
    queryFn: () => shopApi.getProduct(slug),
    // 404 (slug sai / sản phẩm đã ẩn) thì thử lại cũng vô ích
    retry: (failureCount, error) => !isNotFoundError(error) && failureCount < 1,
  });

/** Đánh giá theo trang (và theo số sao nếu có); giữ kết quả cũ trong lúc đổi trang để danh sách không nháy. */
export const useReviewsQuery = (slug: string, page: number, rating?: number) =>
  useQuery({
    queryKey: [...reviewsKey(slug), page, rating ?? "all"],
    queryFn: () => shopApi.getReviews(slug, { page, limit: REVIEWS_PAGE_SIZE, rating }),
    placeholderData: keepPreviousData,
  });

/** Sau khi thêm/sửa/xóa đánh giá: điểm trung bình của sản phẩm đổi nên tải lại cả chi tiết sản phẩm và danh sách ở Shop. */
const useRefreshAfterReviewChange = (slug: string) => {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: reviewsKey(slug) }),
      queryClient.invalidateQueries({ queryKey: productKey(slug) }),
      queryClient.invalidateQueries({ queryKey: ["shop", "products"] }),
    ]);
};

export const useCreateReview = (slug: string) => {
  const refresh = useRefreshAfterReviewChange(slug);
  return useMutation({
    mutationFn: (input: ReviewInput) => shopApi.createReview(slug, input),
    onSuccess: refresh,
  });
};

export const useUpdateReview = (slug: string) => {
  const refresh = useRefreshAfterReviewChange(slug);
  return useMutation({
    mutationFn: ({ id, ...input }: ReviewInput & { id: string }) => shopApi.updateReview(id, input),
    onSuccess: refresh,
  });
};

export const useDeleteReview = (slug: string) => {
  const refresh = useRefreshAfterReviewChange(slug);
  return useMutation({
    mutationFn: (id: string) => shopApi.deleteReview(id),
    onSuccess: refresh,
  });
};

/**
 * Sản phẩm liên quan = sản phẩm cùng danh mục (nổi bật trước), bỏ chính sản phẩm đang xem.
 * Xin dư 1 sản phẩm để sau khi loại sản phẩm hiện tại vẫn đủ RELATED_PRODUCTS_LIMIT.
 */
export const useRelatedProductsQuery = (categorySlug: string, excludeId: string) =>
  useQuery({
    queryKey: ["shop", "products", "related", categorySlug],
    queryFn: async () => {
      const params = new URLSearchParams({
        category: categorySlug,
        limit: String(RELATED_PRODUCTS_LIMIT + 1),
        sort: "featured",
      });
      const { data } = await shopApi.getProducts(params);
      return data;
    },
    select: (items) =>
      items.filter((item) => item.id !== excludeId).slice(0, RELATED_PRODUCTS_LIMIT),
    staleTime: 5 * 60_000,
  });
