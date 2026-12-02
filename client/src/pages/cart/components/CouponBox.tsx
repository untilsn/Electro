import { useState, type FormEvent } from "react";
import { TagIcon, XIcon } from "@phosphor-icons/react";
import { Link, useSearchParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PATHS } from "@/routers/paths";
import type { CartCoupon } from "@/types/cart";

interface CouponBoxProps {
  coupon: CartCoupon | null;
  pending: boolean;
  onApply: (code: string) => void;
  onRemove: () => void;
}

/** Khung nhập mã giảm giá; khi đã áp dụng thì hiện mã đang dùng kèm nút gỡ */
const CouponBox = ({ coupon, pending, onApply, onRemove }: CouponBoxProps) => {
  // "Dùng ngay" ở ví mã (/profile/coupons) mở giỏ hàng với ?coupon=MÃ: điền sẵn vào ô nhập
  const [searchParams] = useSearchParams();
  const [code, setCode] = useState(() => searchParams.get("coupon")?.trim().slice(0, 30) ?? "");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = code.trim();
    if (value) onApply(value);
  };

  return (
    <section aria-labelledby="coupon-title" className="space-y-3">
      <h2 id="coupon-title" className="text-lg font-semibold text-gray-800">
        Mã giảm giá
      </h2>

      {coupon ? (
        <div className="flex items-start justify-between gap-3 border border-dashed border-primary bg-primary-light px-4 py-3">
          <div className="flex min-w-0 items-start gap-2">
            <TagIcon className="mt-0.5 size-5 shrink-0 text-primary-dark" aria-hidden="true" />
            <div className="min-w-0">
              <p className="font-semibold tracking-wide text-gray-800">{coupon.code}</p>
              {coupon.description && (
                <p className="text-xs font-light text-gray-600">{coupon.description}</p>
              )}
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onRemove}
            disabled={pending}
            aria-label={`Gỡ mã ${coupon.code}`}
            className="size-8 shrink-0 text-gray-600 hover:bg-danger-light hover:text-danger-hover"
          >
            <XIcon className="size-4" aria-hidden="true" />
          </Button>
        </div>
      ) : (
        <>
          <p className="text-sm font-light text-gray-500">
            Nhập mã giảm giá (nếu có) để được giảm giá cho đơn hàng của bạn. Mã cần nằm trong{" "}
            <Link
              to={PATHS.profileCoupons}
              className="font-medium text-primary-dark underline-offset-4 hover:underline"
            >
              ví mã của bạn
            </Link>
            , bạn có thể{" "}
            <Link
              to={PATHS.coupons}
              className="font-medium text-primary-dark underline-offset-4 hover:underline"
            >
              nhận thêm mã tại đây
            </Link>
            .
          </p>

          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              value={code}
              onChange={(event) => setCode(event.target.value)}
              maxLength={30}
              placeholder="Nhập mã giảm giá"
              aria-label="Mã giảm giá"
              autoComplete="off"
              className="h-10 rounded-full px-4 uppercase placeholder:normal-case"
            />
            <Button
              type="submit"
              disabled={pending || !code.trim()}
              className="h-10 w-full rounded-full bg-gray-800 text-white hover:bg-gray-800/90"
            >
              {pending ? "Đang kiểm tra..." : "Áp dụng"}
            </Button>
          </form>
        </>
      )}
    </section>
  );
};

export default CouponBox;
