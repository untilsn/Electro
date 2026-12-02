import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { orderApi } from "@/api/orderApi";
import { CART_QUERY_KEY, useAddManyToCart } from "@/hooks/useCart";
import { COUPON_KEYS } from "@/hooks/useCoupons";
import { PATHS } from "@/routers/paths";
import type { OrderDetail, OrderListParams } from "@/types/order";
import { getErrorMessage } from "@/utils/error";

const ORDER_KEYS = {
  all: ["orders"] as const,
  list: (params: OrderListParams) => ["orders", "list", params] as const,
  detail: (id: string | undefined) => ["orders", "detail", id] as const,
};

/** Danh sách đơn của tôi; đổi trang / tab lọc thì giữ dữ liệu cũ cho tới khi có dữ liệu mới (không nháy trắng) */
export const useMyOrders = (params: OrderListParams) =>
  useQuery({
    queryKey: ORDER_KEYS.list(params),
    queryFn: () => orderApi.list(params),
    placeholderData: keepPreviousData,
  });

export const useOrderDetail = (id: string | undefined) =>
  useQuery({
    queryKey: ORDER_KEYS.detail(id),
    queryFn: () => orderApi.get(id!),
    enabled: Boolean(id),
  });

/**
 * Đặt hàng. Thành công: giỏ đã được server dọn (dòng đã đặt + mã giảm giá) và mã đã dùng xong
 * -> làm mới giỏ (badge header cập nhật theo), ví mã giảm giá và danh sách đơn hàng.
 */
export const usePlaceOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: orderApi.create,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: COUPON_KEYS.all });
      void queryClient.invalidateQueries({ queryKey: ORDER_KEYS.all });
    },
  });
};

/**
 * Thanh toán đơn bằng VNPay: xin link rồi chuyển cả trang sang cổng VNPay.
 * Xong VNPay đưa khách về /checkout/success/:id (server đã xác nhận thanh toán trước đó).
 */
export const usePayWithVnpay = () =>
  useMutation({
    mutationFn: orderApi.createVnpayUrl,
    onSuccess: (paymentUrl) => window.location.assign(paymentUrl),
    onError: (error) => toast.error(getErrorMessage(error, "Không mở được cổng thanh toán VNPay")),
  });

/** Hủy đơn: cập nhật ngay chi tiết đơn, làm mới danh sách; mã giảm giá đã dùng được server trả lại ví */
export const useCancelOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => orderApi.cancel(id, reason),
    onSuccess: (order) => {
      queryClient.setQueryData(ORDER_KEYS.detail(order.id), order);
      void queryClient.invalidateQueries({ queryKey: ORDER_KEYS.all });
      void queryClient.invalidateQueries({ queryKey: COUPON_KEYS.all });
      toast.success("Đã hủy đơn hàng");
    },
    onError: (error) => toast.error(getErrorMessage(error, "Không thể hủy đơn hàng")),
  });
};

/** "Mua lại": thêm toàn bộ sản phẩm của đơn vào giỏ (món ngừng bán / hết hàng bị bỏ qua và báo rõ) rồi mở giỏ hàng */
export const useReorder = () => {
  const navigate = useNavigate();
  const { mutate, isPending } = useAddManyToCart();

  const reorder = (order: OrderDetail) =>
    mutate(
      order.items.map((item) => ({ variantId: item.variant, quantity: item.quantity })),
      {
        onSuccess: ({ added, skipped }) => {
          if (added > 0) toast.success(`Đã thêm ${added} sản phẩm vào giỏ hàng`);
          if (skipped.length > 0) {
            toast.error(
              `${skipped.length} sản phẩm không thêm được: ${skipped
                .map(({ name }) => name ?? "Sản phẩm")
                .join(", ")}`,
            );
          }
          if (added > 0) navigate(PATHS.cart);
        },
      },
    );

  return { reorder, isPending };
};
