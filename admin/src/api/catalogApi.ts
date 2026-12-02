import { ADMIN_ENDPOINTS } from "@/api/endpoints";
import axiosAdmin from "@/lib/axios";
import type { Category } from "@/types/category";
import type { Pagination } from "@/types/common";
import type { Brand } from "@/types/product";

interface ApiList<T> {
  data: T[];
  pagination: Pagination;
}

/** Danh mục / thương hiệu dùng cho bộ lọc và form (server giới hạn tối đa 100 / trang) */
export const catalogApi = {
  categories: () =>
    axiosAdmin
      .get<ApiList<Category>>(ADMIN_ENDPOINTS.categories, {
        params: { limit: 100, sortBy: "name", sortOrder: "asc" },
      })
      .then((res) => res.data.data),

  brands: () =>
    axiosAdmin
      .get<ApiList<Brand>>(ADMIN_ENDPOINTS.brands, {
        params: { limit: 100, sortBy: "name", sortOrder: "asc" },
      })
      .then((res) => res.data.data),
};
