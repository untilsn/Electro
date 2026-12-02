import { Check, X } from "@phosphor-icons/react";

import { ORDER_STATUS_META } from "@/constants/orderConstant";
import { cn } from "@/lib/utils";
import type { Order } from "@/types/order";
import { formatDateTime } from "@/utils/format";

/** Lịch sử trạng thái của đơn (cũ -> mới), mốc "Đã hủy" tô đỏ */
export default function OrderTimeline({ order }: { order: Order }) {
  return (
    <ol aria-label="Lịch sử trạng thái" className="space-y-4">
      {order.statusHistory.map((entry, index) => {
        const cancelled = entry.status === "cancelled";
        const isLast = index === order.statusHistory.length - 1;

        return (
          <li key={`${entry.status}-${entry.at}`} className="relative flex gap-3">
            {!isLast && (
              <span
                aria-hidden="true"
                className="absolute top-8 bottom-[-1rem] left-4 w-px -translate-x-1/2 bg-border"
              />
            )}

            <span
              aria-hidden="true"
              className={cn(
                "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full",
                cancelled ? "bg-danger/15 text-danger" : "bg-primary/15 text-primary",
              )}
            >
              {cancelled ? (
                <X className="size-4" weight="bold" />
              ) : (
                <Check className="size-4" weight="bold" />
              )}
            </span>

            <div className="pt-0.5">
              <p className="text-sm font-semibold">{ORDER_STATUS_META[entry.status].label}</p>
              <p className="text-xs text-muted-foreground">{formatDateTime(entry.at)}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
