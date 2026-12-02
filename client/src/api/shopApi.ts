import api from "@/lib/axios";
import type {
  CategoryItem,
  ProductDetail,
  ProductFilters,
  ProductsResponse,
  ReviewInput,
  ReviewItem,
  ReviewsResponse,
} from "@/types/shop";

import { SHOP_ENDPOINTS } from "./endpoints";

export const shopApi = {
  getCategories: async () => {
    const { data } = await api.get<{ data: CategoryItem[] }>(SHOP_ENDPOINTS.categories);
    return data.data;
  },

  getFilters: async (category?: string) => {
    const { data } = await api.get<{ data: ProductFilters }>(SHOP_ENDPOINTS.productFilters, {
      params: category ? { category } : undefined,
    });
    return data.data;
  },

  /** `params` là URLSearchParams để giữ nguyên các khóa dạng spec[ram] */
  getProducts: async (params: URLSearchParams) => {
    const { data } = await api.get<ProductsResponse>(SHOP_ENDPOINTS.products, { params });
    return data;
  },

  getProduct: async (slug: string) => {
    const { data } = await api.get<{ data: ProductDetail }>(SHOP_ENDPOINTS.product(slug));
    return data.data;
  },

  getReviews: async (slug: string, params: { page: number; limit: number; rating?: number }) => {
    const { data } = await api.get<ReviewsResponse>(SHOP_ENDPOINTS.productReviews(slug), { params });
    return data;
  },

  createReview: async (slug: string, input: ReviewInput) => {
    const { data } = await api.post<{ data: ReviewItem }>(SHOP_ENDPOINTS.productReviews(slug), input);
    return data.data;
  },

  updateReview: async (id: string, input: Partial<ReviewInput>) => {
    const { data } = await api.put<{ data: ReviewItem }>(SHOP_ENDPOINTS.review(id), input);
    return data.data;
  },

  deleteReview: async (id: string) => {
    await api.delete(SHOP_ENDPOINTS.review(id));
  },
};
