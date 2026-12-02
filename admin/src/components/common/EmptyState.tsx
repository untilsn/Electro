import type { ReactNode } from "react";
import { WarningCircle, type Icon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/utils/error";

interface EmptyStateProps {
  icon: Icon;
  title: string;
  description?: string;
  action?: ReactNode;
}

/** Trạng thái rỗng của bảng / danh sách (chưa có dữ liệu hoặc bộ lọc không khớp) */
export function EmptyState({ icon: IconComponent, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center gap-4 px-6 py-12 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/12 text-primary">
        <IconComponent className="size-7" weight="duotone" />
      </span>
      <div className="space-y-1">
        <p className="font-semibold">{title}</p>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

interface ErrorStateProps {
  title: string;
  error: unknown;
  onRetry: () => void;
  /** Nút phụ cạnh "Thử lại" (vd "Về danh sách") */
  extra?: ReactNode;
}

/** Trạng thái lỗi tải dữ liệu kèm nút thử lại */
export function ErrorState({ title, error, onRetry, extra }: ErrorStateProps) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center gap-4 px-6 py-12 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-danger/15 text-danger">
        <WarningCircle className="size-7" weight="duotone" />
      </span>
      <div className="space-y-1">
        <p className="font-semibold">{title}</p>
        <p className="max-w-md text-sm text-muted-foreground">{getErrorMessage(error)}</p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={onRetry}>
          Thử lại
        </Button>
        {extra}
      </div>
    </div>
  );
}
