import { CircleNotchIcon, LockSimpleIcon, WarningIcon } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import ImageWithFallback from "@/components/common/ImageWithFallback";
import { Button } from "@/components/ui/button";
import { FREE_SHIPPING_THRESHOLD } from "@/constants/checkoutConstant";
import { PATHS } from "@/routers/paths";
import type { Cart, CartItem } from "@/types/cart";
import { formatCurrency } from "@/utils/format";

interface OrderSummaryProps {
  cart: Cart;
  items: CartItem[];
  soldOutItems: CartItem[];
  shippingFee: number;
  grandTotal: number;
  placing: boolean;
}

const attributesText = (attributes: Record<string, string>) =>
  Object.values(attributes).join(" · ");

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-baseline justify-between gap-3">
    <dt className="font-light">{label}</dt>
    <dd className="text-right font-semibold">{children}</dd>
  </div>
);

/** "Đơn hàng của bạn": danh sách sản phẩm, tạm tính / giảm giá / phí giao hàng / tổng cộng và nút đặt hàng */
const OrderSummary = ({
  cart,
  items,
  soldOutItems,
  shippingFee,
  grandTotal,
  placing,
}: OrderSummaryProps) => {
  const { subtotal, discount, coupon } = cart;
  const remainingForFreeShipping = FREE_SHIPPING_THRESHOLD - cart.total;

  return (
    <aside
      aria-labelledby="order-summary-title"
      className="space-y-5 border border-border bg-white p-5 lg:sticky lg:top-28"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="order-summary-title" className="text-lg font-semibold text-gray-800">
          Đơn hàng của bạn
        </h2>
        <Link
          to={PATHS.cart}
          className="text-sm text-primary-dark underline-offset-4 hover:underline"
        >
          Sửa giỏ hàng
        </Link>
      </div>

      <ul className="divide-y divide-border">
        {items.map((item) => (
          <li key={item.variantId} className="flex gap-3 py-3 first:pt-0">
            <div className="relative size-16 shrink-0 overflow-hidden border border-border bg-gray-50">
              <ImageWithFallback
                src={item.image}
                alt=""
                className="size-full object-contain"
                loading="lazy"
              />
              <span className="absolute top-0 right-0 min-w-5 bg-gray-800 px-1 text-center text-xs leading-5 text-white">
                {item.quantity}
              </span>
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

      {soldOutItems.length > 0 && (
        <div
          role="status"
          className="flex gap-2 border border-primary bg-primary-light p-3 text-sm"
        >
          <WarningIcon className="mt-0.5 size-4 shrink-0 text-primary-dark" aria-hidden="true" />
          <p className="font-light text-gray-700">
            {soldOutItems.length} sản phẩm đã hết hàng nên sẽ không được đặt và vẫn nằm trong giỏ
            hàng.
          </p>
        </div>
      )}

      <dl className="space-y-2.5 border-t border-border pt-4 text-sm text-gray-800">
        <Row label="Tạm tính">{formatCurrency(subtotal)}</Row>

        {discount > 0 && (
          <Row label={`Giảm giá${coupon ? ` (${coupon.code})` : ""}`}>
            -{formatCurrency(discount)}
          </Row>
        )}

        <Row label="Phí vận chuyển">
          {shippingFee === 0 ? (
            <span className="text-success-hover">Miễn phí</span>
          ) : (
            formatCurrency(shippingFee)
          )}
        </Row>

        {shippingFee > 0 && remainingForFreeShipping > 0 && (
          <p className="text-xs font-light text-gray-500">
            Mua thêm {formatCurrency(remainingForFreeShipping)} để được miễn phí vận chuyển.
          </p>
        )}

        <div className="flex items-baseline justify-between gap-3 border-t border-border pt-3">
          <dt className="font-semibold">Tổng cộng</dt>
          <dd className="text-2xl font-bold">{formatCurrency(grandTotal)}</dd>
        </div>
      </dl>

      <Button
        type="submit"
        size="xl"
        disabled={placing || items.length === 0}
        aria-busy={placing}
        className="h-11 w-full rounded-full text-base"
      >
        {placing ? (
          <CircleNotchIcon className="animate-spin" aria-hidden="true" />
        ) : (
          <LockSimpleIcon weight="bold" aria-hidden="true" />
        )}
        {placing ? "Đang đặt hàng…" : "Đặt hàng"}
      </Button>

      <p className="text-center text-xs font-light text-gray-500">
        Bằng việc đặt hàng, bạn đồng ý với điều khoản mua hàng của cửa hàng.
      </p>
    </aside>
  );
};

export default OrderSummary;
