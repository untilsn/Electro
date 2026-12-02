import { PackageIcon } from "@phosphor-icons/react";
import { Link, useSearchParams } from "react-router-dom";

import Pagination from "@/components/common/Pagination";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ORDER_STATUSES, ORDERS_PAGE_SIZE } from "@/constants/orderConstant";
import { useMyOrders } from "@/hooks/useOrders";
import { cn } from "@/lib/utils";
import { PATHS } from "@/routers/paths";
import type { OrderStatus } from "@/types/order";

import OrderCard from "./components/OrderCard";

type StatusFilter = "all" | OrderStatus;

const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Tất cả" },
  ...ORDER_STATUSES.map(({ value, label }) => ({ value, label })),
];

const parseFilter = (raw: string | null): StatusFilter =>
  FILTERS.some(({ value }) => value === raw) ? (raw as StatusFilter) : "all";

const parsePage = (raw: string | null) => {
  const page = Number(raw);
  return Number.isInteger(page) && page >= 1 ? page : 1;
};

/**
 * Tab "Đơn hàng" (/profile/orders): lịch sử đơn của tôi, lọc theo trạng thái và phân trang.
 * Bộ lọc + trang nằm trên URL (?status=&page=) nên quay lại từ trang chi tiết vẫn giữ nguyên vị trí.
 */
export default function OrdersTab() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filter = parseFilter(searchParams.get("status"));
  const page = parsePage(searchParams.get("page"));

  const { data, isPending, isError, isFetching, refetch } = useMyOrders({
    page,
    limit: ORDERS_PAGE_SIZE,
    status: filter === "all" ? undefined : filter,
  });

  const updateParams = (patch: { status?: StatusFilter; page?: number }) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (patch.status !== undefined) {
          if (patch.status === "all") next.delete("status");
          else next.set("status", patch.status);
        }
        if (!patch.page || patch.page === 1) next.delete("page");
        else next.set("page", String(patch.page));
        return next;
      },
      { replace: true },
    );
  };

  if (isPending) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Đang tải đơn hàng">
        <Skeleton className="h-8 w-48" />
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-48" />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <p className="text-lg font-semibold text-gray-800">Không tải được đơn hàng</p>
        <p className="text-sm text-gray-500">Kiểm tra kết nối rồi thử lại.</p>
        <Button onClick={() => refetch()} className="rounded-full px-6">
          Thử lại
        </Button>
      </div>
    );
  }

  const { items, pagination, summary } = data;

  // Chưa từng có đơn nào: không cần bộ lọc, chỉ mời đi mua sắm
  if (summary.all === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <PackageIcon className="size-12 text-gray-400" aria-hidden="true" />
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-gray-800">Bạn chưa có đơn hàng nào</h2>
          <p className="text-sm text-gray-500">Các đơn hàng của bạn sẽ xuất hiện ở đây.</p>
        </div>
        <Button asChild size="lg">
          <Link to={PATHS.shop}>Mua sắm ngay</Link>
        </Button>
      </div>
    );
  }

  return (
    <section aria-labelledby="orders-title" className="space-y-6">
      <h2 id="orders-title" className="text-xl font-bold text-gray-800">
        Lịch sử đơn hàng
      </h2>

      {/* Mobile: hàng bộ lọc cuộn ngang thay vì xuống dòng */}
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
              onClick={() => updateParams({ status: value })}
              className={cn(
                "shrink-0 border px-3 py-1.5 text-sm transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                isActive
                  ? "border-primary bg-primary font-medium text-primary-foreground"
                  : "border-input text-gray-700 hover:border-primary hover:text-primary-dark",
              )}
            >
              {label} ({summary[value]})
            </button>
          );
        })}
      </div>

      {items.length === 0 ? (
        <p className="py-12 text-center text-sm text-gray-500">
          {page > 1 && pagination.totalPages > 0 ? (
            <button
              type="button"
              className="underline"
              onClick={() => updateParams({ page: pagination.totalPages })}
            >
              Về trang cuối
            </button>
          ) : (
            "Không có đơn hàng nào ở trạng thái này."
          )}
        </p>
      ) : (
        <div className={cn("space-y-4 transition-opacity", isFetching && "opacity-60")}>
          {items.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onChange={(next) => updateParams({ page: next })}
      />
    </section>
  );
}
