import { useState } from "react";
import { ArrowRight, CheckCircle, CircleNotch, X } from "@phosphor-icons/react";
import { Link, useParams } from "react-router-dom";

import BackLink from "@/components/common/BackLink";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { ErrorState } from "@/components/common/EmptyState";
import ImageThumb from "@/components/common/ImageThumb";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ORDER_ACTION_LABELS,
  ORDER_STATUS_META,
  ORDER_TRANSITIONS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_META,
} from "@/constants/orderConstant";
import { useOrder } from "@/hooks/useOrders";
import { PATHS } from "@/routers/paths";
import type { Order } from "@/types/order";
import { formatCurrency, formatDateTime } from "@/utils/format";

import OrderTimeline from "./components/OrderTimeline";
import { useOrderStatusActions } from "./hooks/useOrderStatusActions";

const attributesText = (attributes: Record<string, string>) =>
  Object.values(attributes).join(" · ");

const TotalRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-baseline justify-between gap-3">
    <dt className="text-muted-foreground">{label}</dt>
    <dd className="font-medium">{children}</dd>
  </div>
);

const InfoRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <dt className="text-xs text-muted-foreground">{label}</dt>
    <dd className="mt-0.5 text-sm font-medium break-words">{children}</dd>
  </div>
);

const DetailSkeleton = () => (
  <div className="space-y-5" aria-busy="true" aria-label="Đang tải đơn hàng">
    <Skeleton className="h-5 w-32" />
    <Skeleton className="h-16 rounded-3xl" />
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <Skeleton className="h-96 rounded-3xl" />
      <Skeleton className="h-96 rounded-3xl" />
    </div>
  </div>
);

/** Chi tiết một đơn: xem thông tin, chuyển trạng thái giao hàng, cập nhật thanh toán, hủy đơn */
export default function OrderDetailPage() {
  const { id } = useParams();
  const { data: order, isPending, error, refetch } = useOrder(id);
  const { changeStatus, changePayment, isPending: isChanging } = useOrderStatusActions();
  const [cancelOpen, setCancelOpen] = useState(false);

  if (isPending) return <DetailSkeleton />;

  if (error || !order) {
    return (
      <div className="space-y-5">
        <BackLink to={PATHS.orders}>Đơn hàng</BackLink>
        <Card className="p-0">
          <ErrorState
            title="Không tải được đơn hàng"
            error={error}
            onRetry={() => void refetch()}
            extra={
              <Link to={PATHS.orders} className={buttonVariants({ variant: "ghost" })}>
                Về danh sách
              </Link>
            }
          />
        </Card>
      </div>
    );
  }

  const status = ORDER_STATUS_META[order.status];
  const payment = PAYMENT_STATUS_META[order.paymentStatus];
  const transitions = ORDER_TRANSITIONS[order.status];
  const forwardTransitions = transitions.filter((next) => next !== "cancelled");
  const canCancel = transitions.includes("cancelled");
  const { shippingAddress: address, user } = order;

  return (
    <div className="space-y-5">
      <BackLink to={PATHS.orders}>Đơn hàng</BackLink>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-xl font-bold">Đơn {order.code}</h2>
              <Badge variant={status.tone}>{status.label}</Badge>
              <Badge variant={payment.tone}>{payment.label}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Đặt lúc {formatDateTime(order.createdAt)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canCancel && (
              <Button
                variant="outline"
                disabled={isChanging}
                onClick={() => setCancelOpen(true)}
                className="text-danger hover:text-danger"
              >
                <X /> {ORDER_ACTION_LABELS.cancelled}
              </Button>
            )}

            {forwardTransitions.map((next) => (
              <Button
                key={next}
                disabled={isChanging}
                onClick={() => void changeStatus(order, next).catch(() => undefined)}
              >
                {isChanging ? (
                  <CircleNotch className="animate-spin" />
                ) : (
                  <ArrowRight weight="bold" />
                )}
                {ORDER_ACTION_LABELS[next]}
              </Button>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Sản phẩm ({order.items.length})</CardTitle>
            </CardHeader>

            <ul className="divide-y divide-border">
              {order.items.map((item) => (
                <li key={item.variant} className="flex gap-4 py-4 first:pt-0">
                  <ImageThumb src={item.image} alt="" className="size-16 rounded-xl" />

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      SKU {item.sku}
                      {attributesText(item.attributes) && ` · ${attributesText(item.attributes)}`}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.quantity} × {formatCurrency(item.salePrice)}
                      {item.price > item.salePrice && (
                        <span className="ml-2 line-through">{formatCurrency(item.price)}</span>
                      )}
                    </p>
                  </div>

                  <p className="font-semibold whitespace-nowrap">
                    {formatCurrency(item.lineTotal)}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-2 space-y-2 border-t border-border pt-4 text-sm">
              <TotalRow label="Tạm tính">{formatCurrency(order.subtotal)}</TotalRow>
              {order.discount > 0 && (
                <TotalRow label={`Giảm giá${order.couponCode ? ` (${order.couponCode})` : ""}`}>
                  -{formatCurrency(order.discount)}
                </TotalRow>
              )}
              <TotalRow label="Phí vận chuyển">
                {order.shippingFee === 0 ? "Miễn phí" : formatCurrency(order.shippingFee)}
              </TotalRow>
              <div className="flex items-baseline justify-between gap-3 border-t border-border pt-3">
                <dt className="font-semibold">Tổng cộng</dt>
                <dd className="text-xl font-bold">{formatCurrency(order.total)}</dd>
              </div>
            </dl>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Lịch sử trạng thái</CardTitle>
            </CardHeader>
            <OrderTimeline order={order} />
            {order.status === "cancelled" && <CancelNote order={order} />}
          </Card>
        </div>

        <aside className="min-w-0 space-y-6 lg:sticky lg:top-28">
          <Card>
            <CardHeader>
              <CardTitle>Khách hàng</CardTitle>
            </CardHeader>
            <dl className="space-y-3">
              <InfoRow label="Tài khoản">{user ? user.name : "Tài khoản đã bị xóa"}</InfoRow>
              {user && <InfoRow label="Email">{user.email}</InfoRow>}
              {user?.phone && <InfoRow label="Điện thoại tài khoản">{user.phone}</InfoRow>}
            </dl>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Giao đến</CardTitle>
            </CardHeader>
            <dl className="space-y-3">
              <InfoRow label="Người nhận">{address.name}</InfoRow>
              <InfoRow label="Số điện thoại">
                <a href={`tel:${address.phone}`} className="hover:text-primary">
                  {address.phone}
                </a>
              </InfoRow>
              <InfoRow label="Địa chỉ">
                {address.addressLine}, {address.ward.name}, {address.province.name}
              </InfoRow>
              {order.note && <InfoRow label="Ghi chú của khách">{order.note}</InfoRow>}
            </dl>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Thanh toán</CardTitle>
            </CardHeader>
            <dl className="space-y-3">
              <InfoRow label="Phương thức">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</InfoRow>
              <InfoRow label="Trạng thái">
                <Badge variant={payment.tone}>{payment.label}</Badge>
                {order.paidAt && (
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    {formatDateTime(order.paidAt)}
                  </span>
                )}
              </InfoRow>
            </dl>

            {order.status !== "cancelled" && (
              <Button
                variant="outline"
                className="mt-4 w-full"
                disabled={isChanging}
                onClick={() =>
                  void changePayment(
                    order,
                    order.paymentStatus === "paid" ? "unpaid" : "paid",
                  ).catch(() => undefined)
                }
              >
                <CheckCircle />
                {order.paymentStatus === "paid"
                  ? "Đánh dấu chưa thanh toán"
                  : "Đánh dấu đã thanh toán"}
              </Button>
            )}
          </Card>
        </aside>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        tone="danger"
        title={`Hủy đơn ${order.code}?`}
        description="Sản phẩm sẽ được hoàn lại kho và mã giảm giá (nếu có) được trả về ví của khách. Không thể hoàn tác."
        confirmLabel="Hủy đơn hàng"
        cancelLabel="Giữ đơn"
        onConfirm={() => changeStatus(order, "cancelled")}
      />
    </div>
  );
}

/** Ai hủy, lúc nào, lý do (khách tự hủy mới có lý do) */
function CancelNote({ order }: { order: Order }) {
  return (
    <p className="mt-4 border-t border-border pt-3 text-sm text-muted-foreground">
      {order.cancelledBy === "user" ? "Khách hàng tự hủy đơn" : "Cửa hàng đã hủy đơn"}
      {order.cancelledAt ? ` lúc ${formatDateTime(order.cancelledAt)}` : ""}
      {order.cancelledBy === "user" && order.cancelReason ? `. Lý do: ${order.cancelReason}` : "."}
    </p>
  );
}
