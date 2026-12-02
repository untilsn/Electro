import { Link } from "react-router-dom";

import ImageWithFallback from "@/components/common/ImageWithFallback";
import OrderStatusBadge from "@/components/order/OrderStatusBadge";
import { Button } from "@/components/ui/button";
import { PATHS } from "@/routers/paths";
import type { OrderDetail } from "@/types/order";
import { formatCurrency, formatDate } from "@/utils/format";

/** Số sản phẩm hiện trong thẻ; phần còn lại gộp thành "và n sản phẩm khác" */
const MAX_VISIBLE_ITEMS = 3;

const OrderCard = ({ order }: { order: OrderDetail }) => {
  const visibleItems = order.items.slice(0, MAX_VISIBLE_ITEMS);
  const hiddenCount = order.items.length - visibleItems.length;

  return (
    <article className="border border-border">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-border bg-gray-100 px-4 py-3 text-sm">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          <p className="font-semibold text-gray-800">
            <span className="font-normal text-gray-500">Mã đơn </span>
            {order.code}
          </p>
          <p className="text-gray-600">
            <span className="text-gray-500">Ngày đặt </span>
            <time dateTime={order.createdAt}>{formatDate(order.createdAt)}</time>
          </p>
        </div>

        <OrderStatusBadge status={order.status} />
      </header>

      <ul className="divide-y divide-border px-4">
        {visibleItems.map((item) => (
          <li key={item.variant} className="flex items-center gap-4 py-4">
            <ImageWithFallback
              src={item.image}
              alt={item.name}
              className="size-16 shrink-0 bg-gray-100 object-contain p-1"
              iconClassName="size-8"
            />

            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm font-medium text-gray-800">{item.name}</p>
              <p className="mt-0.5 text-xs text-gray-500">
                {Object.values(item.attributes).join(" · ")}
                {Object.keys(item.attributes).length > 0 && " · "}
                Số lượng: {item.quantity}
              </p>
            </div>

            <p className="shrink-0 text-sm text-gray-700">{formatCurrency(item.lineTotal)}</p>
          </li>
        ))}

        {hiddenCount > 0 && (
          <li className="py-3 text-sm text-gray-500">và {hiddenCount} sản phẩm khác</li>
        )}
      </ul>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-sm">
        <Button asChild variant="outline" size="sm" className="rounded-full px-5">
          <Link to={PATHS.profileOrderDetail(order.id)}>Xem chi tiết</Link>
        </Button>

        <p className="flex items-center gap-2">
          <span className="text-gray-500">Tổng tiền</span>
          <span className="text-base font-bold text-gray-800">{formatCurrency(order.total)}</span>
        </p>
      </footer>
    </article>
  );
};

export default OrderCard;
