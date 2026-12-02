import { useEffect, useRef, useState } from "react";
import { TicketIcon } from "@phosphor-icons/react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

import CouponTicket from "@/components/coupon/CouponTicket";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UNAVAILABLE_LABELS } from "@/constants/couponConstant";
import { useMyCoupons } from "@/hooks/useCoupons";
import { cn } from "@/lib/utils";
import { PATHS } from "@/routers/paths";
import type { UserCoupon, UserCouponStatus } from "@/types/coupon";
import { isNotStarted } from "@/utils/coupon";
import { formatDate } from "@/utils/format";

const FILTERS: { value: UserCouponStatus; label: string }[] = [
  { value: "available", label: "Có thể dùng" },
  { value: "used", label: "Đã dùng" },
  { value: "expired", label: "Hết hạn" },
];

const EMPTY_TEXT: Record<UserCouponStatus, string> = {
  available: "Bạn không có mã nào có thể dùng lúc này.",
  used: "Bạn chưa dùng mã giảm giá nào.",
  expired: "Không có mã nào hết hạn.",
};

/** Nhãn / nút ở góc phải vé theo trạng thái của mã trong ví */
const renderAction = ({ status, reason, usedAt, coupon }: UserCoupon) => {
  if (status === "used") {
    return (
      <span className="text-sm font-semibold text-gray-600">
        Đã dùng{usedAt ? ` ${formatDate(usedAt)}` : ""}
      </span>
    );
  }

  if (status === "expired") {
    return (
      <span className="text-sm font-semibold text-gray-600">
        {UNAVAILABLE_LABELS[reason ?? "expired"]}
      </span>
    );
  }

  if (isNotStarted(coupon)) {
    return <span className="text-sm font-semibold text-gray-600">Chưa đến hạn</span>;
  }

  return (
    <Button asChild size="sm" className="rounded-full px-5">
      {/* Giỏ hàng tự điền sẵn mã này vào ô nhập */}
      <Link to={`${PATHS.cart}?coupon=${encodeURIComponent(coupon.code)}`}>Dùng ngay</Link>
    </Button>
  );
};

/** Tab "Mã giảm giá" (/profile/coupons): ví mã của người dùng, lọc theo trạng thái, bấm vào mã để sao chép */
export default function CouponsTab() {
  const { data: items, isPending, isError, refetch } = useMyCoupons();
  const [filter, setFilter] = useState<UserCouponStatus>("available");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const resetTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  const copyCode = async ({ id, coupon }: UserCoupon) => {
    try {
      await navigator.clipboard.writeText(coupon.code);
    } catch {
      toast.error("Không thể sao chép, hãy chọn và sao chép mã thủ công");
      return;
    }

    toast.success(`Đã sao chép mã ${coupon.code}`);
    setCopiedId(id);
    window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setCopiedId(null), 2000);
  };

  if (isPending) {
    return (
      <div className="grid gap-6 sm:grid-cols-2" aria-busy="true">
        {Array.from({ length: 2 }, (_, index) => (
          <Skeleton key={index} className="h-80" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 py-12 text-center">
        <p className="text-gray-600">Không thể tải danh sách mã giảm giá.</p>
        <Button onClick={() => void refetch()}>Thử lại</Button>
      </div>
    );
  }

  // Ví trống: không cần bộ lọc, chỉ mời đi nhận mã
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <TicketIcon className="size-12 text-gray-400" aria-hidden="true" />
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-gray-800">Bạn chưa có mã giảm giá nào</h2>
          <p className="text-sm text-gray-500">
            Nhận mã ở trang Mã giảm giá, mã tặng sẽ tự xuất hiện tại đây.
          </p>
        </div>
        <Button asChild size="lg">
          <Link to={PATHS.coupons}>Nhận mã ngay</Link>
        </Button>
      </div>
    );
  }

  const countOf = (status: UserCouponStatus) =>
    items.filter((item) => item.status === status).length;
  const visible = items.filter((item) => item.status === filter);

  return (
    <section aria-labelledby="coupons-title" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="coupons-title" className="text-xl font-bold text-gray-800">
          Mã giảm giá của tôi
        </h2>
        <Link
          to={PATHS.coupons}
          className="text-sm font-medium text-primary-dark underline-offset-4 hover:underline"
        >
          Nhận thêm mã
        </Link>
      </div>

      <div
        role="group"
        aria-label="Lọc theo trạng thái"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {FILTERS.map(({ value, label }) => {
          const isActive = filter === value;

          return (
            <button
              key={value}
              type="button"
              aria-pressed={isActive}
              onClick={() => setFilter(value)}
              className={cn(
                "shrink-0 border px-3 py-1.5 text-sm transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                isActive
                  ? "border-primary bg-primary font-medium text-primary-foreground"
                  : "border-input text-gray-700 hover:border-primary hover:text-primary-dark",
              )}
            >
              {label} ({countOf(value)})
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <p className="py-12 text-center text-sm text-gray-500">{EMPTY_TEXT[filter]}</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          {visible.map((item) => {
            const usable = item.status === "available";

            return (
              <CouponTicket
                key={item.id}
                coupon={item.coupon}
                tone="tint"
                muted={!usable}
                action={renderAction(item)}
                onCodeClick={usable ? () => void copyCode(item) : undefined}
                codeCopied={copiedId === item.id}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
