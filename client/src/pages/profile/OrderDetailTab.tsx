import { ArrowLeftIcon, ArrowsClockwiseIcon } from "@phosphor-icons/react";
import { Link, useParams } from "react-router-dom";

import OrderAddressCard from "@/components/order/OrderAddressCard";
import OrderItemsCard from "@/components/order/OrderItemsCard";
import PayVnpayButton from "@/components/order/PayVnpayButton";
import OrderStatusBadge from "@/components/order/OrderStatusBadge";
import OrderTimeline from "@/components/order/OrderTimeline";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getPaymentMethodLabel } from "@/constants/checkoutConstant";
import { canCancelOrder, PAYMENT_STATUS_LABELS } from "@/constants/orderConstant";
import { useOrderDetail, useReorder } from "@/hooks/useOrders";
import { PATHS } from "@/routers/paths";
import { formatDate, formatDateTime } from "@/utils/format";

import CancelOrderPanel from "./components/CancelOrderPanel";

const BackToOrders = () => (
  <Link
    to={PATHS.profileOrders}
    className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-primary-dark"
  >
    <ArrowLeftIcon className="size-4" aria-hidden="true" />
    Tất cả đơn hàng
  </Link>
);

/** Chi tiết một đơn (/profile/orders/:id): tiến trình, sản phẩm, địa chỉ, thanh toán, hủy đơn, mua lại */
export default function OrderDetailTab() {
  const { id } = useParams();
  const { data: order, isPending, isError, refetch } = useOrderDetail(id);
  const { reorder, isPending: isReordering } = useReorder();

  if (isPending) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Đang tải đơn hàng">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-24" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <p className="text-lg font-semibold text-gray-800">Không tìm thấy đơn hàng</p>
        <p className="max-w-sm text-sm font-light text-gray-500">
          Đơn hàng không tồn tại hoặc không thuộc tài khoản của bạn.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Button variant="outline" onClick={() => refetch()} className="rounded-full px-6">
            Thử lại
          </Button>
          <Button asChild className="rounded-full px-6">
            <Link to={PATHS.profileOrders}>Về danh sách đơn</Link>
          </Button>
        </div>
      </div>
    );
  }

  const paid = order.paymentStatus === "paid";

  return (
    <section aria-labelledby="order-detail-title" className="space-y-6">
      <BackToOrders />

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="order-detail-title" className="text-xl font-bold text-gray-800">
            Đơn hàng {order.code}
          </h2>
          <p className="mt-1 text-sm font-light text-gray-500">
            Đặt ngày <time dateTime={order.createdAt}>{formatDate(order.createdAt)}</time>
          </p>
        </div>
        <OrderStatusBadge status={order.status} className="text-base" />
      </header>

      <div className="border border-border bg-white p-5">
        <OrderTimeline order={order} />
        {order.status === "cancelled" && (
          <p className="mt-4 border-t border-border pt-3 text-sm font-light text-gray-600">
            {order.cancelledBy === "admin" ? "Cửa hàng đã hủy đơn này" : "Bạn đã hủy đơn này"}
            {order.cancelledAt ? ` lúc ${formatDateTime(order.cancelledAt)}` : ""}
            {order.cancelledBy === "user" && order.cancelReason
              ? `. Lý do: ${order.cancelReason}`
              : "."}
          </p>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_18rem]">
        <OrderItemsCard order={order} />

        <div className="space-y-6">
          <OrderAddressCard order={order} />

          <section aria-label="Thanh toán" className="border border-border bg-white p-5">
            <h3 className="text-lg font-semibold text-gray-800">Thanh toán</h3>
            <dl className="mt-3 space-y-1 text-sm">
              <dd className="font-semibold text-gray-800">
                {getPaymentMethodLabel(order.paymentMethod)}
              </dd>
              <dd className={paid ? "text-success-hover" : "font-light text-gray-600"}>
                {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                {paid && order.paidAt ? ` · ${formatDateTime(order.paidAt)}` : ""}
              </dd>
            </dl>
          </section>
        </div>
      </div>

      <div className="flex flex-wrap items-start gap-3">
        <PayVnpayButton order={order} />

        {canCancelOrder(order.status) && <CancelOrderPanel key={order.id} order={order} />}

        <Button
          type="button"
          disabled={isReordering}
          onClick={() => reorder(order)}
          className="rounded-full px-6"
        >
          <ArrowsClockwiseIcon aria-hidden="true" />
          {isReordering ? "Đang thêm…" : "Mua lại"}
        </Button>
      </div>
    </section>
  );
}
