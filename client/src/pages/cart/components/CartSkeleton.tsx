import { Skeleton } from "@/components/ui/skeleton";

/** Khung chờ khi đang tải giỏ hàng: bảng bên trái, sidebar bên phải */
const CartSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="Đang tải giỏ hàng"
    className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]"
  >
    <div className="space-y-4 border border-border bg-white p-4">
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} className="flex items-center gap-4">
          <Skeleton className="size-20 shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <Skeleton className="h-8 w-24" />
        </div>
      ))}
    </div>

    <div className="space-y-4 border border-border bg-white p-5">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-10 w-full rounded-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  </div>
);

export default CartSkeleton;
