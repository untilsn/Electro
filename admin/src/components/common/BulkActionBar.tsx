import { Eye, EyeSlash, Trash, X, type Icon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";

interface BulkActionBarProps {
  count: number;
  /** Đơn vị đếm: "danh mục", "sản phẩm"... */
  unit: string;
  disabled?: boolean;
  onShow: () => void;
  onHide: () => void;
  /** Bỏ trống nếu mục này không cho xóa hàng loạt (vd mã giảm giá chỉ bật / tắt) */
  onDelete?: () => void;
  onClear: () => void;
  /** Nhãn / biểu tượng nút bật – tắt; mặc định "Hiển thị" / "Ẩn" */
  showLabel?: string;
  hideLabel?: string;
  showIcon?: Icon;
  hideIcon?: Icon;
}

/** Thanh thao tác hàng loạt nổi ở đáy màn hình, chỉ hiện khi có dòng được chọn */
export default function BulkActionBar({
  count,
  unit,
  disabled,
  onShow,
  onHide,
  onDelete,
  onClear,
  showLabel = "Hiển thị",
  hideLabel = "Ẩn",
  showIcon: ShowIcon = Eye,
  hideIcon: HideIcon = EyeSlash,
}: BulkActionBarProps) {
  if (count === 0) return null;

  return (
    <div
      role="toolbar"
      aria-label={`Thao tác với các ${unit} đã chọn`}
      className="fixed bottom-6 left-1/2 z-30 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 animate-in flex-wrap items-center justify-center gap-2 rounded-2xl border border-border bg-popover/95 px-3 py-2.5 text-popover-foreground shadow-2xl backdrop-blur fade-in-0 slide-in-from-bottom-4"
    >
      <p className="px-2 text-sm whitespace-nowrap" aria-live="polite">
        Đã chọn <strong className="text-primary">{count}</strong> {unit}
      </p>
      <span aria-hidden="true" className="hidden h-6 w-px bg-border sm:block" />

      <Button size="sm" variant="outline" disabled={disabled} onClick={onShow}>
        <ShowIcon /> {showLabel}
      </Button>
      <Button size="sm" variant="outline" disabled={disabled} onClick={onHide}>
        <HideIcon /> {hideLabel}
      </Button>
      {onDelete && (
        <Button size="sm" variant="destructive" disabled={disabled} onClick={onDelete}>
          <Trash /> Xóa
        </Button>
      )}
      <Button size="sm" variant="ghost" disabled={disabled} onClick={onClear}>
        <X /> Bỏ chọn
      </Button>
    </div>
  );
}
