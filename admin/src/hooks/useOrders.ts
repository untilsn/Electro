import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { orderApi } from "@/api/orderApi";
import type { Order, OrderListParams, OrderStatus, PaymentStatus } from "@/types/order";

export const orderKeys = {
  all: ["admin", "orders"] as const,
  list: (params: OrderListParams) => [...orderKeys.all, "list", params] as const,
  detail: (id: string) => [...orderKeys.all, "detail", id] as const,
  pendingCount: [...["admin", "orders"], "pending-count"] as const,
};

export const useOrders = (params: OrderListParams) =>
  useQuery({
    queryKey: orderKeys.list(params),
    queryFn: () => orderApi.list(params),
    placeholderData: keepPreviousData, // đổi trang / tab: giữ dữ liệu cũ, không nháy trắng
  });

export const useOrder = (id: string | undefined) =>
  useQuery({
    queryKey: orderKeys.detail(id ?? ""),
    queryFn: () => orderApi.get(id!),
    enabled: Boolean(id),
  });

/** Số đơn đang chờ xác nhận (hiện trên menu); tự làm mới mỗi phút để admin thấy đơn mới */
export const usePendingOrderCount = () =>
  useQuery({
    queryKey: orderKeys.pendingCount,
    queryFn: async () => {
      const { pagination } = await orderApi.list({
        page: 1,
        limit: 1,
        status: "pending",
        sortBy: "createdAt",
        sortOrder: "desc",
      });
      return pagination.total;
    },
    refetchInterval: 60_000,
    staleTime: 30_000,
  });

/** Server trả đơn đã cập nhật: ghi thẳng vào cache chi tiết rồi làm mới danh sách / số đơn chờ */
const useApplyOrder = () => {
  const queryClient = useQueryClient();
  return (order: Order) => {
    queryClient.setQueryData(orderKeys.detail(order.id), order);
    return queryClient.invalidateQueries({ queryKey: orderKeys.all });
  };
};

export const useUpdateOrderStatus = () => {
  const applyOrder = useApplyOrder();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      orderApi.updateStatus(id, status),
    onSuccess: applyOrder,
  });
};

export const useUpdateOrderPayment = () => {
  const applyOrder = useApplyOrder();
  return useMutation({
    mutationFn: ({ id, paymentStatus }: { id: string; paymentStatus: PaymentStatus }) =>
      orderApi.updatePayment(id, paymentStatus),
    onSuccess: applyOrder,
  });
};
