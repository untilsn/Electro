import { SUPPORT_NAME } from "@/constants/chatConstant";
import { useChatUnreadCount } from "@/hooks/useChat";
import { cn } from "@/lib/utils";

interface ChatUnreadBadgeProps {
  /** Chỉ hiện chấm đỏ, không hiện số (dùng khi chỗ đặt quá nhỏ, vd icon tài khoản) */
  dot?: boolean;
  className?: string;
}

/**
 * Báo số tin chưa đọc từ Electro Support, đặt cạnh link "Tin nhắn" (tab profile, menu tài khoản).
 * Tự ẩn khi không có tin chưa đọc hoặc tài khoản không được chat (khách, admin).
 */
export default function ChatUnreadBadge({ dot = false, className }: ChatUnreadBadgeProps) {
  const unread = useChatUnreadCount();
  if (unread <= 0) return null;

  const label = `${unread} tin nhắn chưa đọc từ ${SUPPORT_NAME}`;

  if (dot) {
    return <span role="status" aria-label={label} className={cn("size-2.5 rounded-full bg-danger", className)} />;
  }

  return (
    <span
      role="status"
      aria-label={label}
      className={cn(
        "flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[11px] font-semibold text-white",
        className,
      )}
    >
      {unread > 9 ? "9+" : unread}
    </span>
  );
}
