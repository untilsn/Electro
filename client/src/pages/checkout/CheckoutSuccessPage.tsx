import { CheckCircleIcon, PackageIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { Link, useParams } from "react-router-dom";

import AppBreadcrumb from "@/components/common/AppBreadcrumb";
import PageHeader from "@/components/common/PageHeader";
import OrderAddressCard from "@/components/order/OrderAddressCard";
import OrderItemsCard from "@/components/order/OrderItemsCard";
import PayVnpayButton from "@/components/order/PayVnpayButton";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getPaymentMethodLabel } from "@/constants/checkoutConstant";
import { getOrderStatus, isAwaitingVnpayPayment } from "@/constants/orderConstant";
import { useOrderDetail } from "@/hooks/useOrders";
import { PATHS } from "@/routers/paths";
import type { OrderDetail } from "@/types/order";
import { formatDate } from "@/utils/format";

const BREADCRUMBS = [{ label: "Trang chủ", to: PATHS.home }, { label: "Đặt hàng" }];

/** Lời nhắn tiếp theo tùy cách thanh toán */
const nextStepText = (order: OrderDetail) => {
  if (order.paymentMethod === "vnpay") {
    return order.paymentStatus === "paid"
      ? "Bạn đã thanh toán thành công qua VNPay. Cửa hàng sẽ sớm xác nhận và giao đơn hàng."
      : "Đơn hàng đã được tạo nhưng chưa thanh toán. Bạn có thể thanh toán lại bằng nút bên dưới.";
  }

  return order.paymentMethod === "bank_transfer"
    ? "Cửa hàng sẽ liên hệ với bạn qua số điện thoại để gửi thông tin chuyển khoản và xác nhận đơn hàng."
    : "Cửa hàng sẽ sớm xác nhận đơn hàng. Bạn thanh toán bằng tiền mặt khi nhận được sản phẩm.";
};

const OrderSkeleton = () => (
  <div className="mx-auto max-w-3xl space-y-4" aria-busy="true" aria-label="Đang tải đơn hàng">
    <Skeleton className="mx-auto size-16 rounded-full" />
    <Skeleton className="mx-auto h-8 w-72" />
    <Skeleton className="h-40" />
    <Skeleton className="h-56" />
  </div>
);

/** Trang cảm ơn sau khi đặt hàng (/checkout/success/:id, cần đăng nhập): tóm tắt đơn vừa đặt */
export default function CheckoutSuccessPage() {
  const { id } = useParams();
  const { data: order, isPending, isError, refetch } = useOrderDetail(id);

  // Đã chọn VNPay nhưng chưa trả tiền (khách hủy / thanh toán lỗi / bỏ giữa chừng)
  const awaitingPayment = order ? isAwaitingVnpayPayment(order) : false;

  return (
    <>
      <PageHeader title={awaitingPayment ? "Chờ thanh toán" : "Đặt hàng thành công"} />
      <AppBreadcrumb items={BREADCRUMBS} />

      <div className="container py-10">
        {isPending ? (
          <OrderSkeleton />
        ) : isError || !order ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-xl font-semibold text-gray-800">Không tìm thấy đơn hàng</p>
            <p className="max-w-sm font-light text-gray-500">
              Đơn hàng không tồn tại hoặc không thuộc tài khoản của bạn.
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              <Button variant="outline" onClick={() => refetch()} className="rounded-full px-6">
                Thử lại
              </Button>
              <Button asChild className="rounded-full px-6">
                <Link to={PATHS.shop}>Tiếp tục mua sắm</Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-8">
            <div className="flex flex-col items-center gap-3 text-center">
              {awaitingPayment ? (
                <WarningCircleIcon
                  className="size-16 text-primary-hover"
                  weight="fill"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircleIcon
                  className="size-16 text-success-hover"
                  weight="fill"
                  aria-hidden="true"
                />
              )}
              <h2 className="text-2xl font-bold text-gray-800">
                {awaitingPayment ? "Đơn hàng đang chờ thanh toán" : "Cảm ơn bạn đã đặt hàng!"}
              </h2>
              <p className="max-w-xl font-light text-gray-600">{nextStepText(order)}</p>
            </div>

            <dl className="grid gap-4 border border-border bg-white p-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="font-light text-gray-500">Mã đơn hàng</dt>
                <dd className="mt-1 font-semibold text-gray-800">{order.code}</dd>
              </div>
              <div>
                <dt className="font-light text-gray-500">Ngày đặt</dt>
                <dd className="mt-1 font-semibold text-gray-800">{formatDate(order.createdAt)}</dd>
              </div>
              <div>
                <dt className="font-light text-gray-500">Trạng thái</dt>
                <dd className="mt-1 font-semibold text-gray-800">
                  {getOrderStatus(order.status).label}
                </dd>
              </div>
              <div>
                <dt className="font-light text-gray-500">Thanh toán</dt>
                <dd className="mt-1 font-semibold text-gray-800">
                  {getPaymentMethodLabel(order.paymentMethod)}
                </dd>
              </div>
            </dl>

            <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_16rem]">
              <OrderItemsCard order={order} />
              <OrderAddressCard order={order} />
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              <PayVnpayButton order={order} />
              <Button asChild variant="outline" className="rounded-full px-6">
                <Link to={PATHS.profileOrderDetail(order.id)}>
                  <PackageIcon aria-hidden="true" />
                  Xem đơn hàng của tôi
                </Link>
              </Button>
              <Button asChild className="rounded-full px-6">
                <Link to={PATHS.shop}>Tiếp tục mua sắm</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
