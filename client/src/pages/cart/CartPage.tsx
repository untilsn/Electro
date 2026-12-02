import { ArrowLeftIcon, ShoppingBagIcon, TrashIcon } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import AppBreadcrumb from "@/components/common/AppBreadcrumb";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PATHS } from "@/routers/paths";

import CartPerks from "./components/CartPerks";
import CartRow from "./components/CartRow";
import CartSkeleton from "./components/CartSkeleton";
import CartSummary from "./components/CartSummary";
import CouponBox from "./components/CouponBox";
import { useCartPage } from "./hooks/useCartPage";

const COLUMN_COUNT = 5;

const BREADCRUMBS = [{ label: "Trang chủ", to: PATHS.home }, { label: "Giỏ hàng" }];

/**
 * Trang giỏ hàng (/cart, cần đăng nhập): bảng sản phẩm (đổi số lượng, xóa, xóa tất cả có hoàn tác),
 * sidebar gồm mã giảm giá + tổng giỏ hàng, và dải tiện ích bên dưới.
 */
export default function CartPage() {
  const {
    cart,
    isPending,
    isError,
    refetch,
    isBusy,
    changeQuantity,
    remove,
    clear,
    isCouponPending,
    applyCoupon,
    removeCoupon,
  } = useCartPage();

  const items = cart?.items ?? [];

  return (
    <>
      <PageHeader
        title="Giỏ hàng"
        subtitle={items.length > 0 ? `${items.length} sản phẩm trong giỏ hàng của bạn` : undefined}
      />
      <AppBreadcrumb items={BREADCRUMBS} />

      <div className="container py-8">
        {isPending ? (
          <CartSkeleton />
        ) : isError || !cart ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-xl font-semibold text-gray-800">Không tải được giỏ hàng</p>
            <p className="font-light text-gray-500">Kiểm tra kết nối rồi thử lại.</p>
            <Button onClick={() => refetch()} className="mt-2 rounded-full px-6">
              Thử lại
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 border border-dashed border-border px-4 py-16 text-center">
            <ShoppingBagIcon className="size-12 text-gray-400" aria-hidden="true" />
            <p className="text-lg font-semibold text-gray-800">Giỏ hàng của bạn đang trống</p>
            <p className="max-w-sm text-sm font-light text-gray-500">
              Hãy chọn vài sản phẩm yêu thích rồi quay lại đây để thanh toán.
            </p>
            <Button asChild className="mt-2 rounded-full px-6">
              <Link to={PATHS.shop}>Khám phá sản phẩm</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
              <div className="border border-border bg-white">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50 hover:bg-gray-50">
                      <TableHead className="w-12 pr-0">
                        <span className="sr-only">Xóa</span>
                      </TableHead>
                      <TableHead>Sản phẩm</TableHead>
                      <TableHead>Đơn giá</TableHead>
                      <TableHead className="text-center">Số lượng</TableHead>
                      <TableHead className="text-right">Thành tiền</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {items.map((item) => (
                      <CartRow
                        key={item.variantId}
                        item={item}
                        disabled={isBusy}
                        onChangeQuantity={changeQuantity}
                        onRemove={remove}
                      />
                    ))}
                  </TableBody>

                  <TableFooter>
                    <TableRow>
                      <TableCell colSpan={COLUMN_COUNT}>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <Button asChild variant="outline" className="rounded-full">
                            <Link to={PATHS.shop}>
                              <ArrowLeftIcon aria-hidden="true" />
                              Tiếp tục mua sắm
                            </Link>
                          </Button>

                          <Button
                            type="button"
                            variant="outline"
                            onClick={clear}
                            disabled={isBusy}
                            className="rounded-full border-danger text-danger-hover hover:bg-danger-light hover:text-danger-hover"
                          >
                            <TrashIcon aria-hidden="true" />
                            Xóa giỏ hàng
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </div>

              <aside className="flex flex-col gap-6 border border-border bg-white p-5 lg:sticky lg:top-28">
                <CouponBox
                  coupon={cart.coupon}
                  pending={isCouponPending}
                  onApply={applyCoupon}
                  onRemove={() => removeCoupon()}
                />
                <CartSummary cart={cart} />
              </aside>
            </div>

            <CartPerks />
          </>
        )}
      </div>
    </>
  );
}
