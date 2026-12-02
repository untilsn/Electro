import { ADMIN_ENDPOINTS } from "@/api/endpoints";
import axiosAdmin from "@/lib/axios";
import type {
  Category,
  CategoryListParams,
  CategoryListResult,
  CategoryPayload,
} from "@/types/category";

const BASE = ADMIN_ENDPOINTS.categories;

interface ListApiResponse {
  data: Category[];
  pagination: CategoryListResult["pagination"];
  summary: CategoryListResult["summary"];
}

const unwrap = <T>(promise: Promise<{ data: { data: T } }>) => promise.then((res) => res.data.data);

export const categoryApi = {
  list: async (params: CategoryListParams): Promise<CategoryListResult> => {
    const { data } = await axiosAdmin.get<ListApiResponse>(BASE, {
      params: { ...params, search: params.search || undefined },
    });
    return { items: data.data, pagination: data.pagination, summary: data.summary };
  },

  /** Lấy toàn bộ kết quả theo bộ lọc (duyệt từng trang 100 dòng) – dùng cho xuất dữ liệu */
  listAll: async (params: Omit<CategoryListParams, "page" | "limit">): Promise<Category[]> => {
    const first = await categoryApi.list({ ...params, page: 1, limit: 100 });
    const all = [...first.items];

    for (let page = 2; page <= first.pagination.totalPages; page++) {
      const next = await categoryApi.list({ ...params, page, limit: 100 });
      all.push(...next.items);
    }

    return all;
  },

  get: (id: string) => unwrap<Category>(axiosAdmin.get(`${BASE}/${id}`)),

  create: (payload: CategoryPayload) => unwrap<Category>(axiosAdmin.post(BASE, payload)),

  update: (id: string, payload: Partial<CategoryPayload>) =>
    unwrap<Category>(axiosAdmin.put(`${BASE}/${id}`, payload)),

  setStatus: (id: string, isActive: boolean) =>
    unwrap<Category>(axiosAdmin.patch(`${BASE}/${id}/status`, { isActive })),

  remove: (id: string) => axiosAdmin.delete(`${BASE}/${id}`),

  uploadImage: (id: string, file: File) => {
    const body = new FormData();
    body.append("image", file);
    return unwrap<Category>(
      axiosAdmin.put(`${BASE}/${id}/image`, body, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60_000,
      }),
    );
  },
};
