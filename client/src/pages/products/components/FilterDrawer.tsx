import { useEffect, type ReactNode } from "react";
import { XIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FilterDrawerProps {
  open: boolean;
  onClose: () => void;
  /** Nội dung nút đáy, vd "Xem 48 sản phẩm" */
  applyLabel: string;
  children: ReactNode;
}

/** Ngăn kéo bộ lọc cho màn hình nhỏ (dưới lg). Bộ lọc áp dụng ngay khi chọn; nút đáy chỉ để đóng. */
const FilterDrawer = ({ open, onClose, applyLabel, children }: FilterDrawerProps) => {
  // Esc để đóng + khóa cuộn trang phía sau khi đang mở
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <div className={cn("lg:hidden", !open && "pointer-events-none")} aria-hidden={!open} inert={!open}>
      <div
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-50 bg-black/50 transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0",
        )}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Bộ lọc sản phẩm"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[88%] max-w-sm flex-col bg-white shadow-lg transition-transform duration-300",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="text-base font-semibold text-gray-800">Bộ lọc</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bộ lọc"
            className="flex size-9 items-center justify-center rounded-full text-gray-600 hover:bg-gray-200"
          >
            <XIcon className="size-5" aria-hidden="true" />
          </button>
        </div>

        {/* Chỉ dựng nội dung khi mở: tránh trùng với sidebar desktop và không còn phần tử ẩn mà vẫn Tab tới được */}
        <div className="flex-1 overflow-y-auto px-4 py-3">{open && children}</div>

        <div className="border-t border-border p-4">
          <Button onClick={onClose} className="w-full" size="lg">
            {applyLabel}
          </Button>
        </div>
      </aside>
    </div>
  );
};

export default FilterDrawer;
