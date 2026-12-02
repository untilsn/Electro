import { ChatCircleDots, X } from "@phosphor-icons/react";

import { useChatUnreadCount } from "@/hooks/useChat";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { selectChatOpen, toggleChat } from "@/redux/slices/chatSlice";

/**
 * Nút chat tròn cố định góc dưới bên phải, nằm ngay trên nút "Lên đầu trang"
 * (nút đó cao 44px, cách đáy 16px/24px -> nút chat cách thêm 12px nên không chồng lấn).
 */
export default function ChatLauncher() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector(selectChatOpen);
  const unread = useChatUnreadCount();

  const label = isOpen
    ? "Thu nhỏ hộp chat"
    : unread > 0
      ? `Mở chat với Electro Support, ${unread} tin nhắn chưa đọc`
      : "Mở chat với Electro Support";

  return (
    <button
      type="button"
      onClick={() => dispatch(toggleChat())}
      aria-label={label}
      aria-expanded={isOpen}
      className={cn(
        "fixed right-3.5 bottom-18 z-40 flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition-all duration-300 outline-none hover:-translate-y-0.5 hover:bg-primary-hover focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:right-5.5 sm:bottom-20",
        // Trên điện thoại hộp chat phủ gần hết màn hình: ẩn nút để khỏi đè lên
        isOpen && "max-sm:hidden",
      )}
    >
      {isOpen ? (
        <X className="size-6" weight="bold" aria-hidden="true" />
      ) : (
        <ChatCircleDots className="size-6" weight="fill" aria-hidden="true" />
      )}

      {!isOpen && unread > 0 && (
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[11px] font-semibold text-white"
        >
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </button>
  );
}
