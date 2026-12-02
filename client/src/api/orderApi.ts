import { axiosClient } from "@/lib/axios";
import type {
  OrderDetail,
  OrderListParams,
  OrderListResult,
  PlaceOrderPayload,
} from "@/types/order";

import { ORDER_ENDPOINTS } from "./endpoints";

interface OrderResponse {
  success: boolean;
  message?: string;
  data: OrderDetail;
}

interface OrderListResponse {
  success: boolean;
  data: OrderDetail[];
  pagination: OrderListResult["pagination"];
  summary: OrderListResult["summary"];
}

export const orderApi = {
  /** Đơn của tôi (mới nhất trước), lọc theo trạng thái, phân trang */
  list: (params: OrderListParams): Promise<OrderListResult> =>
    axiosClient.get<OrderListResponse>(ORDER_ENDPOINTS.base, { params }).then(({ data }) => ({
      items: data.data,
      pagination: data.pagination,
      summary: data.summary,
    })),

  /** Đặt hàng từ giỏ hàng hiện tại */
  create: (payload: PlaceOrderPayload) =>
    axiosClient.post<OrderResponse>(ORDER_ENDPOINTS.base, payload).then((res) => res.data.data),

  get: (id: string) =>
    axiosClient.get<OrderResponse>(ORDER_ENDPOINTS.detail(id)).then((res) => res.data.data),

  /** Link trang thanh toán VNPay cho đơn chưa thanh toán (gọi lại được để thanh toán lại) */
  createVnpayUrl: (id: string) =>
    axiosClient
      .post<{ success: boolean; data: { paymentUrl: string } }>(ORDER_ENDPOINTS.vnpayUrl(id))
      .then((res) => res.data.data.paymentUrl),

  /** Hủy đơn (chỉ khi đơn còn "pending") */
  cancel: (id: string, reason: string) =>
    axiosClient
      .patch<OrderResponse>(ORDER_ENDPOINTS.cancel(id), { reason })
      .then((res) => res.data.data),
};
