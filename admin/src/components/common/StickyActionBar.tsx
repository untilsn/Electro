import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface StickyActionBarProps {
  children: ReactNode;
  className?: string;
}

/**
 * Thanh hành động (Hủy / Lưu) ở đáy form dài.
 *  - Đặt làm con TRỰC TIẾP của <form> (sau khối lưới nội dung), không nằm trong lưới: phần tử `sticky`
 *    trong ô lưới chỉ di chuyển được trong chính ô đó nên không dính đáy màn hình đúng như mong muốn.
 *  - Đang cuộn giữa trang: nổi cách đáy màn hình 1rem để luôn thấy nút Lưu.
 *  - Cuộn tới cuối trang: nằm yên ở vị trí tự nhiên NGAY DƯỚI nội dung (form dùng space-y-6 nên luôn có
 *    khoảng hở phía trên) => không đè lên nội dung.
 */
export default function StickyActionBar({ children, className }: StickyActionBarProps) {
  return (
    <div className={cn("sticky bottom-4 z-20", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-popover/95 px-5 py-3 shadow-2xl backdrop-blur">
        {children}
      </div>
    </div>
  );
}
