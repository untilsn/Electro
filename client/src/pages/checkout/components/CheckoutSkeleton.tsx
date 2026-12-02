import { Skeleton } from "@/components/ui/skeleton";

/** Khung chờ cho trang thanh toán: cột form bên trái, tóm tắt đơn hàng bên phải */
const CheckoutSkeleton = () => (
  <div
    className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_26rem]"
    aria-busy="true"
    aria-label="Đang tải trang thanh toán"
  >
    <div className="space-y-6">
      <Skeleton className="h-8 w-56" />
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-10" />
        ))}
      </div>
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-20" />
      <Skeleton className="h-20" />
    </div>

    <div className="space-y-4 border border-border bg-white p-5">
      <Skeleton className="h-6 w-40" />
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} className="flex gap-3">
          <Skeleton className="size-16 shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      ))}
      <Skeleton className="h-28" />
      <Skeleton className="h-11 rounded-full" />
    </div>
  </div>
);

export default CheckoutSkeleton;
