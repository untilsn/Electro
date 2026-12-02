import { ADMIN_ENDPOINTS } from "@/api/endpoints";
import axiosAdmin from "@/lib/axios";
import type { Coupon, CouponListParams, CouponListResult, CouponPayload } from "@/types/coupon";

const BASE = ADMIN_ENDPOINTS.coupons;

interface ListApiResponse {
  data: Coupon[];
  pagination: CouponListResult["pagination"];
  summary: CouponListResult["summary"];
}

const unwrap = <T>(promise: Promise<{ data: { data: T } }>) => promise.then((res) => res.data.data);

export const couponApi = {
  list: async (params: CouponListParams): Promise<CouponListResult> => {
    const { data } = await axiosAdmin.get<ListApiResponse>(BASE, {
      params: { ...params, search: params.search || undefined },
    });
    return { items: data.data, pagination: data.pagination, summary: data.summary };
  },

  /** Lấy toàn bộ kết quả theo bộ lọc (duyệt từng trang 100 dòng) – dùng cho xuất dữ liệu */
  listAll: async (params: Omit<CouponListParams, "page" | "limit">): Promise<Coupon[]> => {
    const first = await couponApi.list({ ...params, page: 1, limit: 100 });
    const all = [...first.items];

    for (let page = 2; page <= first.pagination.totalPages; page++) {
      const next = await couponApi.list({ ...params, page, limit: 100 });
      all.push(...next.items);
    }

    return all;
  },

  get: (id: string) => unwrap<Coupon>(axiosAdmin.get(`${BASE}/${id}`)),

  create: (payload: CouponPayload) => unwrap<Coupon>(axiosAdmin.post(BASE, payload)),

  update: (id: string, payload: Partial<CouponPayload>) =>
    unwrap<Coupon>(axiosAdmin.put(`${BASE}/${id}`, payload)),

  setStatus: (id: string, isActive: boolean) =>
    unwrap<Coupon>(axiosAdmin.patch(`${BASE}/${id}/status`, { isActive })),
};
