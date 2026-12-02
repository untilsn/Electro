import type { ReactNode } from "react";

import ImageWithFallback from "@/components/common/ImageWithFallback";
import type { OrderDetail } from "@/types/order";
import { formatCurrency } from "@/utils/format";

const attributesText = (attributes: Record<string, string>) =>
  Object.values(attributes).join(" · ");

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex items-baseline justify-between gap-3">
    <dt className="font-light">{label}</dt>
    <dd className="text-right font-semibold">{children}</dd>
  </div>
);

/** Danh sách sản phẩm đã đặt + tạm tính / giảm giá / phí ship / tổng cộng (dùng ở trang cảm ơn và chi tiết đơn) */
const OrderItemsCard = ({
  order,
  title = "Sản phẩm đã đặt",
}: {
  order: OrderDetail;
  title?: string;
}) => (
  <section aria-label={title} className="border border-border bg-white p-5">
    <h3 className="text-lg font-semibold text-gray-800">{title}</h3>

    <ul className="mt-3 divide-y divide-border">
      {order.items.map((item) => (
        <li key={item.variant} className="flex gap-3 py-3">
          <div className="size-16 shrink-0 overflow-hidden border border-border bg-gray-50">
            <ImageWithFallback
              src={item.image}
              alt=""
              className="size-full object-contain"
              loading="lazy"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-sm font-medium text-gray-800">{item.name}</p>
            {attributesText(item.attributes) && (
              <p className="text-xs text-gray-500">{attributesText(item.attributes)}</p>
            )}
            <p className="mt-1 text-xs font-light text-gray-500">
              {item.quantity} × {formatCurrency(item.salePrice)}
            </p>
          </div>

          <p className="text-sm font-semibold whitespace-nowrap text-gray-800">
            {formatCurrency(item.lineTotal)}
          </p>
        </li>
      ))}
    </ul>

    <dl className="mt-2 space-y-2.5 border-t border-border pt-4 text-sm text-gray-800">
      <Row label="Tạm tính">{formatCurrency(order.subtotal)}</Row>
      {order.discount > 0 && (
        <Row label={`Giảm giá${order.couponCode ? ` (${order.couponCode})` : ""}`}>
          -{formatCurrency(order.discount)}
        </Row>
      )}
      <Row label="Phí vận chuyển">
        {order.shippingFee === 0 ? "Miễn phí" : formatCurrency(order.shippingFee)}
      </Row>
      <div className="flex items-baseline justify-between gap-3 border-t border-border pt-3">
        <dt className="font-semibold">Tổng cộng</dt>
        <dd className="text-xl font-bold">{formatCurrency(order.total)}</dd>
      </div>
    </dl>
  </section>
);

export default OrderItemsCard;
