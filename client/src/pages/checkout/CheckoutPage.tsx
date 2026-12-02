import { ArrowLeftIcon, ShoppingBagIcon } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import AppBreadcrumb from "@/components/common/AppBreadcrumb";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PATHS } from "@/routers/paths";

import CheckoutSkeleton from "./components/CheckoutSkeleton";
import OrderSummary from "./components/OrderSummary";
import PaymentMethodSelector from "./components/PaymentMethodSelector";
import ShippingForm from "./components/ShippingForm";
import { useCheckoutPage } from "./hooks/useCheckoutPage";

const BREADCRUMBS = [
  { label: "Trang chủ", to: PATHS.home },
  { label: "Giỏ hàng", to: PATHS.cart },
  { label: "Thanh toán" },
];

/**
 * Trang thanh toán (/checkout, cần đăng nhập): thông tin giao hàng (điền sẵn từ hồ sơ),
 * phương thức thanh toán và tóm tắt đơn hàng. Giá và mã giảm giá lấy từ giỏ hàng trên server.
 */
export default function CheckoutPage() {
  const {
    form,
    submit,
    isPlacing,
    cart,
    items,
    soldOutItems,
    shippingFee,
    grandTotal,
    isPending,
    isError,
    refetch,
    isRedirecting,
    address,
  } = useCheckoutPage();

  const loading = isPending || isRedirecting;

  return (
    <>
      <PageHeader title="Thanh toán" subtitle="Hoàn tất đơn hàng của bạn chỉ với vài bước" />
      <AppBreadcrumb items={BREADCRUMBS} />

      <div className="container py-8">
        {loading ? (
          <CheckoutSkeleton />
        ) : isError || !cart ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-xl font-semibold text-gray-800">
              Không tải được thông tin thanh toán
            </p>
            <p className="font-light text-gray-500">Kiểm tra kết nối rồi thử lại.</p>
            <Button onClick={() => refetch()} className="mt-2 rounded-full px-6">
              Thử lại
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 border border-dashed border-border px-4 py-16 text-center">
            <ShoppingBagIcon className="size-12 text-gray-400" aria-hidden="true" />
            <p className="text-lg font-semibold text-gray-800">
              Không có sản phẩm nào để thanh toán
            </p>
            <p className="max-w-sm text-sm font-light text-gray-500">
              {soldOutItems.length > 0
                ? "Các sản phẩm trong giỏ hàng đã hết hàng. Hãy chọn sản phẩm khác để tiếp tục."
                : "Giỏ hàng của bạn đang trống. Hãy chọn vài sản phẩm yêu thích rồi quay lại đây."}
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              <Button asChild variant="outline" className="rounded-full px-6">
                <Link to={PATHS.cart}>
                  <ArrowLeftIcon aria-hidden="true" />
                  Về giỏ hàng
                </Link>
              </Button>
              <Button asChild className="rounded-full px-6">
                <Link to={PATHS.shop}>Khám phá sản phẩm</Link>
              </Button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={submit}
            noValidate
            className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_26rem]"
          >
            <div className="min-w-0 space-y-8">
              <ShippingForm
                form={form}
                disabled={isPlacing}
                provinceOptions={address.provinceOptions}
                wardOptions={address.wardOptions}
                provincesQuery={address.provincesQuery}
                wardsQuery={address.wardsQuery}
              />

              <PaymentMethodSelector
                register={form.register}
                selected={form.watch("paymentMethod")}
                error={form.formState.errors.paymentMethod?.message}
                disabled={isPlacing}
              />
            </div>

            <OrderSummary
              cart={cart}
              items={items}
              soldOutItems={soldOutItems}
              shippingFee={shippingFee}
              grandTotal={grandTotal}
              placing={isPlacing}
            />
          </form>
        )}
      </div>
    </>
  );
}
