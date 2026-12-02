import { useState } from "react";
import { TicketIcon } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import AppBreadcrumb from "@/components/common/AppBreadcrumb";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CAMPAIGNS, COLLECTABLE_CAMPAIGNS } from "@/constants/couponConstant";
import { useCollectCoupon, useMyCouponIds, usePublicCoupons } from "@/hooks/useCoupons";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/redux/hooks";
import { selectIsAuthenticated } from "@/redux/slices/userSlice";
import { PATHS } from "@/routers/paths";

import PublicCouponCard from "./components/PublicCouponCard";

type CampaignFilter = "all" | (typeof COLLECTABLE_CAMPAIGNS)[number];

const FILTERS: { value: CampaignFilter; label: string }[] = [
  { value: "all", label: "Tất cả" },
  ...COLLECTABLE_CAMPAIGNS.map((value) => ({ value, label: CAMPAIGNS[value].label })),
];

const BREADCRUMBS = [{ label: "Trang chủ", to: PATHS.home }, { label: "Mã giảm giá" }];

const GRID_CLASS = "grid gap-6 sm:grid-cols-2 lg:grid-cols-3";

/**
 * Trang công khai (/coupons): danh sách mã đang phát để người dùng bấm "Nhận mã".
 * Khách xem được; bấm nhận sẽ được đưa tới đăng nhập rồi quay lại đây.
 */
export default function CouponsPage() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const { data: coupons, isPending, isError, refetch } = usePublicCoupons();
  const { data: ownedIds } = useMyCouponIds();
  const { collect, pendingId } = useCollectCoupon();
  const [filter, setFilter] = useState<CampaignFilter>("all");

  const visible = coupons?.filter((coupon) => filter === "all" || coupon.campaignType === filter);

  return (
    <>
      <PageHeader title="Mã giảm giá" subtitle="Nhận mã miễn phí và dùng ngay khi thanh toán" />
      <AppBreadcrumb items={BREADCRUMBS} />

      {/* Nền tối để các vé trắng nổi bật */}
      <section aria-label="Danh sách mã giảm giá" className="bg-bg-body py-10">
        <div className="container space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div
              role="group"
              aria-label="Lọc theo chương trình"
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
                      "shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                      isActive
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-white/30 text-white hover:border-primary hover:text-primary",
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {isAuthenticated && (
              <Link
                to={PATHS.profileCoupons}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                <TicketIcon className="size-4" aria-hidden="true" />
                Mã giảm giá của tôi
              </Link>
            )}
          </div>

          {isPending ? (
            <div className={GRID_CLASS} aria-busy="true">
              {Array.from({ length: 3 }, (_, index) => (
                <Skeleton key={index} className="h-80 bg-white/10" />
              ))}
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center text-white">
              <p>Không thể tải danh sách mã giảm giá.</p>
              <Button onClick={() => void refetch()}>Thử lại</Button>
            </div>
          ) : visible && visible.length > 0 ? (
            <div className={GRID_CLASS}>
              {visible.map((coupon) => (
                <PublicCouponCard
                  key={coupon.id}
                  coupon={coupon}
                  collected={ownedIds?.has(coupon.id) ?? false}
                  pending={pendingId === coupon.id}
                  onCollect={collect}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 py-16 text-center text-white">
              <TicketIcon className="size-12 text-white/50" aria-hidden="true" />
              <p className="text-lg font-semibold">Hiện chưa có mã giảm giá nào</p>
              <p className="text-sm font-light text-white/70">
                Hãy quay lại sau, chúng tôi thường xuyên cập nhật ưu đãi mới.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
