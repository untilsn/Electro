import { CaretDown, Headset } from "@phosphor-icons/react";

import { SUPPORT_NAME } from "@/constants/chatConstant";
import { cn } from "@/lib/utils";

interface ChatHeaderProps {
  /** Không truyền = không hiện trạng thái (vd chưa đăng nhập) */
  status?: "online" | "offline" | "connecting";
  /** Không truyền = không hiện nút thu nhỏ (khung chat nhúng trong trang) */
  onMinimize?: () => void;
}

const STATUS_TEXT = {
  online: "Đang online",
  offline: "Hiện chưa có nhân viên trực tuyến",
  connecting: "Đang kết nối...",
} as const;

/** Đầu hộp chat: avatar + tên Electro Support + trạng thái online/offline + nút thu nhỏ */
export default function ChatHeader({ status, onMinimize }: ChatHeaderProps) {
  return (
    <header className="flex items-center gap-3 bg-primary px-4 py-3 text-primary-foreground">
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gray-800 text-primary"
      >
        <Headset className="size-6" weight="fill" />
      </span>

      <div className="min-w-0 flex-1">
        <h2 className="truncate text-base leading-tight font-semibold">{SUPPORT_NAME}</h2>
        {status && (
          <p className="flex items-center gap-1.5 text-xs">
            <span
              aria-hidden="true"
              className={cn(
                "size-2 shrink-0 rounded-full",
                status === "online" && "bg-green-600",
                status === "offline" && "bg-gray-500",
                status === "connecting" && "animate-pulse bg-gray-500",
              )}
            />
            <span className="truncate">{STATUS_TEXT[status]}</span>
          </p>
        )}
      </div>

      {onMinimize && (
        <button
          type="button"
          onClick={onMinimize}
          aria-label="Thu nhỏ hộp chat"
          className="flex size-8 shrink-0 items-center justify-center rounded-full outline-none transition-colors hover:bg-black/10 focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <CaretDown className="size-5" weight="bold" aria-hidden="true" />
        </button>
      )}
    </header>
  );
}
