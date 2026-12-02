import toast from "react-hot-toast";

import { ORDER_STATUS_META } from "@/constants/orderConstant";
import { useUpdateOrderPayment, useUpdateOrderStatus } from "@/hooks/useOrders";
import type { Order, OrderStatus, PaymentStatus } from "@/types/order";
import { getErrorMessage } from "@/utils/error";

/**
 * Đổi trạng thái / thanh toán của đơn kèm thông báo. Ném lại lỗi để hộp thoại xác nhận (nếu có)
 * ở nơi gọi giữ nguyên trạng thái mở cho admin thử lại hoặc hủy.
 */
export const useOrderStatusActions = () => {
  const statusMutation = useUpdateOrderStatus();
  const paymentMutation = useUpdateOrderPayment();

  const changeStatus = async (order: Order, status: OrderStatus) => {
    try {
      await statusMutation.mutateAsync({ id: order.id, status });
      toast.success(`Đơn ${order.code}: ${ORDER_STATUS_META[status].label.toLowerCase()}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  };

  const changePayment = async (order: Order, paymentStatus: PaymentStatus) => {
    try {
      await paymentMutation.mutateAsync({ id: order.id, paymentStatus });
      toast.success(
        paymentStatus === "paid"
          ? `Đã đánh dấu đơn ${order.code} đã thanh toán`
          : `Đã đánh dấu đơn ${order.code} chưa thanh toán`,
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  };

  return {
    changeStatus,
    changePayment,
    isPending: statusMutation.isPending || paymentMutation.isPending,
  };
};
