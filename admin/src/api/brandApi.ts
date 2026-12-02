import { ADMIN_ENDPOINTS } from "@/api/endpoints";
import axiosAdmin from "@/lib/axios";
import type {
  Brand,
  BrandListParams,
  BrandListResult,
  BrandPayload,
} from "@/types/brand";

const BASE = ADMIN_ENDPOINTS.brands;

interface ListApiResponse {
  data: Brand[];
  pagination: BrandListResult["pagination"];
  summary: BrandListResult["summary"];
}

const unwrap = <T>(promise: Promise<{ data: { data: T } }>) => promise.then((res) => res.data.data);

export const brandApi = {
  list: async (params: BrandListParams): Promise<BrandListResult> => {
    const { data } = await axiosAdmin.get<ListApiResponse>(BASE, {
      params: { ...params, search: params.search || undefined },
    });
    return { items: data.data, pagination: data.pagination, summary: data.summary };
  },

  /** Lấy toàn bộ kết quả theo bộ lọc (duyệt từng trang 100 dòng) – dùng cho xuất dữ liệu */
  listAll: async (params: Omit<BrandListParams, "page" | "limit">): Promise<Brand[]> => {
    const first = await brandApi.list({ ...params, page: 1, limit: 100 });
    const all = [...first.items];

    for (let page = 2; page <= first.pagination.totalPages; page++) {
      const next = await brandApi.list({ ...params, page, limit: 100 });
      all.push(...next.items);
    }

    return all;
  },

  get: (id: string) => unwrap<Brand>(axiosAdmin.get(`${BASE}/${id}`)),

  create: (payload: BrandPayload) => unwrap<Brand>(axiosAdmin.post(BASE, payload)),

  update: (id: string, payload: Partial<BrandPayload>) =>
    unwrap<Brand>(axiosAdmin.put(`${BASE}/${id}`, payload)),

  setStatus: (id: string, isActive: boolean) =>
    unwrap<Brand>(axiosAdmin.patch(`${BASE}/${id}/status`, { isActive })),

  remove: (id: string) => axiosAdmin.delete(`${BASE}/${id}`),

  uploadLogo: (id: string, file: File) => {
    const body = new FormData();
    body.append("logo", file);
    return unwrap<Brand>(
      axiosAdmin.put(`${BASE}/${id}/logo`, body, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60_000,
      }),
    );
  },
};
