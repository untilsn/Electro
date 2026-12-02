import { CheckIcon, XIcon } from "@phosphor-icons/react";

import { getOrderStatus, ORDER_TIMELINE } from "@/constants/orderConstant";
import { cn } from "@/lib/utils";
import type { OrderDetail } from "@/types/order";
import { formatDateTime } from "@/utils/format";

/**
 * Tiến trình đơn hàng: Chờ xác nhận -> Đang xử lý -> Đang giao -> Đã giao.
 * Đơn bị hủy chỉ hiện những mốc đã đi qua rồi tới "Đã hủy".
 */
const OrderTimeline = ({ order }: { order: OrderDetail }) => {
  const reachedAt = new Map(order.statusHistory.map((entry) => [entry.status, entry.at]));
  const cancelled = order.status === "cancelled";

  const steps = cancelled
    ? [...ORDER_TIMELINE.filter((status) => reachedAt.has(status)), "cancelled" as const]
    : ORDER_TIMELINE;

  return (
    <ol aria-label="Tiến trình đơn hàng" className="grid gap-4 sm:flex sm:gap-0">
      {steps.map((status, index) => {
        const at = reachedAt.get(status);
        const done = Boolean(at);
        const isCancelStep = status === "cancelled";

        return (
          <li
            key={status}
            className="relative flex items-start gap-3 sm:flex-1 sm:flex-col sm:items-center sm:text-center"
          >
            {index > 0 && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-4 right-1/2 left-[-50%] hidden h-0.5 sm:block",
                  done ? (isCancelStep ? "bg-danger" : "bg-primary") : "bg-gray-200",
                )}
              />
            )}

            <span
              aria-hidden="true"
              className={cn(
                "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border-2 bg-white",
                !done && "border-gray-200 text-gray-300",
                done && !isCancelStep && "border-primary bg-primary text-primary-foreground",
                isCancelStep && "border-danger bg-danger text-white",
              )}
            >
              {isCancelStep ? (
                <XIcon className="size-4" weight="bold" />
              ) : (
                <CheckIcon className="size-4" weight="bold" />
              )}
            </span>

            <div className="sm:mt-2">
              <p className={cn("text-sm font-medium", done ? "text-gray-800" : "text-gray-400")}>
                {getOrderStatus(status).label}
              </p>
              {at && <p className="text-xs font-light text-gray-500">{formatDateTime(at)}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
};

export default OrderTimeline;
