import { ADMIN_ENDPOINTS } from "@/api/endpoints";
import axiosAdmin from "@/lib/axios";
import type {
  Order,
  OrderListParams,
  OrderListResult,
  OrderStatus,
  PaymentStatus,
} from "@/types/order";

const BASE = ADMIN_ENDPOINTS.orders;

interface ListApiResponse {
  data: Order[];
  pagination: OrderListResult["pagination"];
  summary: OrderListResult["summary"];
}

const unwrap = <T>(promise: Promise<{ data: { data: T } }>) => promise.then((res) => res.data.data);

export const orderApi = {
  list: async (params: OrderListParams): Promise<OrderListResult> => {
    const { data } = await axiosAdmin.get<ListApiResponse>(BASE, {
      params: { ...params, search: params.search || undefined },
    });
    return { items: data.data, pagination: data.pagination, summary: data.summary };
  },

  /** Lấy toàn bộ kết quả theo bộ lọc (duyệt từng trang 100 dòng) – dùng cho xuất dữ liệu */
  listAll: async (params: Omit<OrderListParams, "page" | "limit">): Promise<Order[]> => {
    const first = await orderApi.list({ ...params, page: 1, limit: 100 });
    const all = [...first.items];

    for (let page = 2; page <= first.pagination.totalPages; page++) {
      const next = await orderApi.list({ ...params, page, limit: 100 });
      all.push(...next.items);
    }

    return all;
  },

  get: (id: string) => unwrap<Order>(axiosAdmin.get(`${BASE}/${id}`)),

  updateStatus: (id: string, status: OrderStatus) =>
    unwrap<Order>(axiosAdmin.patch(`${BASE}/${id}/status`, { status })),

  updatePayment: (id: string, paymentStatus: PaymentStatus) =>
    unwrap<Order>(axiosAdmin.patch(`${BASE}/${id}/payment`, { paymentStatus })),
};
