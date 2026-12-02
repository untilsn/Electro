import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { PATHS } from "@/routers/paths";
import type { Cart } from "@/types/cart";
import { formatCurrency } from "@/utils/format";

const SummaryRow = ({ label, children }: { label: ReactNode; children: ReactNode }) => (
  <div className="flex items-baseline justify-between gap-3">
    <dt className="font-light">{label}</dt>
    <dd className="text-right font-semibold">{children}</dd>
  </div>
);

/** Khối "Tổng giỏ hàng": tạm tính, giảm giá, tổng cộng và nút thanh toán */
const CartSummary = ({ cart }: { cart: Cart }) => {
  const { subtotal, discount, total, coupon, totalQuantity } = cart;
  const canCheckout = totalQuantity > 0;

  return (
    <section aria-labelledby="cart-total-title" className="bg-primary p-5 text-gray-800">
      <h2 id="cart-total-title" className="text-lg font-semibold">
        Tổng giỏ hàng
      </h2>

      <dl className="mt-4 space-y-2.5 text-sm">
        <SummaryRow label="Tạm tính">{formatCurrency(subtotal)}</SummaryRow>

        <SummaryRow label="Phí vận chuyển">
          <span className="font-normal">Tính khi thanh toán</span>
        </SummaryRow>

        {discount > 0 && (
          <SummaryRow label={`Giảm giá${coupon ? ` (${coupon.code})` : ""}`}>
            -{formatCurrency(discount)}
          </SummaryRow>
        )}

        <div className="flex items-baseline justify-between gap-3 border-t border-gray-800/20 pt-3">
          <dt className="font-semibold">Tổng cộng</dt>
          <dd className="text-2xl font-bold">{formatCurrency(total)}</dd>
        </div>
      </dl>

      {canCheckout ? (
        <Button
          asChild
          size="xl"
          className="mt-5 h-11 w-full rounded-full bg-white text-base text-gray-800 hover:bg-gray-800 hover:text-white"
        >
          <Link to={PATHS.checkout}>Tiến hành thanh toán</Link>
        </Button>
      ) : (
        <Button
          type="button"
          disabled
          size="xl"
          className="mt-5 h-11 w-full rounded-full bg-white text-base text-gray-800"
        >
          Không có sản phẩm để thanh toán
        </Button>
      )}
    </section>
  );
};

export default CartSummary;
