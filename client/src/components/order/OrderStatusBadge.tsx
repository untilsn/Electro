import { getOrderStatus } from "@/constants/orderConstant";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types/order";

/** Chấm màu + nhãn trạng thái đơn hàng */
const OrderStatusBadge = ({ status, className }: { status: OrderStatus; className?: string }) => {
  const { label, dotClassName } = getOrderStatus(status);

  return (
    <span className={cn("inline-flex items-center gap-2 font-medium text-gray-800", className)}>
      <span aria-hidden="true" className={cn("size-2 rounded-full", dotClassName)} />
      {label}
    </span>
  );
};

export default OrderStatusBadge;
