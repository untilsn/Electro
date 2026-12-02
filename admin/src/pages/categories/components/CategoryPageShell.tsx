import { Link } from "react-router-dom";

import { ErrorState } from "@/components/common/EmptyState";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PATHS } from "@/routers/paths";

/** Khung chờ khi đang tải chi tiết một danh mục */
export function CategoryPageSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Đang tải">
      <Skeleton className="h-40 rounded-3xl" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Skeleton className="h-96 rounded-3xl" />
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    </div>
  );
}

/** Lỗi tải (không tìm thấy, mất kết nối...) kèm nút thử lại / quay về danh sách */
export function CategoryPageError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <Card className="p-0">
      <ErrorState
        title="Không tải được danh mục"
        error={error}
        onRetry={onRetry}
        extra={
          <Link to={PATHS.categories} className={buttonVariants({ variant: "ghost" })}>
            Về danh sách
          </Link>
        }
      />
    </Card>
  );
}
