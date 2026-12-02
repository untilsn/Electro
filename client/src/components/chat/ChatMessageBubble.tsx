import { ArrowClockwise, Check, Checks, CircleNotch, Headset, WarningCircle, X } from "@phosphor-icons/react";

import { SUPPORT_NAME } from "@/constants/chatConstant";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types/chat";
import { formatMessageTime } from "@/utils/chatFormat";

interface ChatMessageBubbleProps {
  message: ChatMessage;
  /** Hiện avatar Support (tin đầu của một cụm tin liên tiếp) */
  showAvatar: boolean;
  onRetry?: (message: ChatMessage) => void;
  onDiscard?: (message: ChatMessage) => void;
}

/** Trạng thái dưới tin của chính mình: đang gửi / lỗi / đã gửi / đã xem */
function OwnStatus({ message, onRetry, onDiscard }: Omit<ChatMessageBubbleProps, "showAvatar">) {
  if (message.localStatus === "sending") {
    return (
      <span className="flex items-center gap-1">
        <CircleNotch className="size-3 animate-spin" aria-hidden="true" />
        Đang gửi
      </span>
    );
  }

  if (message.localStatus === "failed") {
    return (
      <span className="flex flex-wrap items-center justify-end gap-x-2 text-danger">
        <span className="flex items-center gap-1">
          <WarningCircle className="size-3.5" aria-hidden="true" weight="fill" />
          {message.localError ?? "Gửi lỗi"}
        </span>
        {onRetry && (
          <button
            type="button"
            onClick={() => onRetry(message)}
            className="flex items-center gap-0.5 font-medium underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <ArrowClockwise className="size-3" aria-hidden="true" />
            Gửi lại
          </button>
        )}
        {onDiscard && (
          <button
            type="button"
            onClick={() => onDiscard(message)}
            aria-label="Bỏ tin nhắn"
            className="outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <X className="size-3" aria-hidden="true" />
          </button>
        )}
      </span>
    );
  }

  return message.isRead ? (
    <span className="flex items-center gap-1 text-primary-dark">
      <Checks className="size-3.5" aria-hidden="true" />
      Đã xem
    </span>
  ) : (
    <span className="flex items-center gap-1">
      <Check className="size-3.5" aria-hidden="true" />
      Đã gửi
    </span>
  );
}

/** Một tin nhắn: của mình nằm bên phải, của Electro Support nằm bên trái */
export default function ChatMessageBubble({ message, showAvatar, onRetry, onDiscard }: ChatMessageBubbleProps) {
  const isOwn = message.senderRole === "user";

  return (
    <div className={cn("flex items-end gap-2", isOwn ? "justify-end" : "justify-start")}>
      {!isOwn && (
        <span
          aria-hidden="true"
          className={cn(
            "flex size-7 shrink-0 items-center justify-center rounded-full bg-gray-800 text-primary",
            !showAvatar && "invisible",
          )}
        >
          <Headset className="size-4" weight="fill" />
        </span>
      )}

      <div className={cn("flex max-w-[78%] flex-col gap-1", isOwn ? "items-end" : "items-start")}>
        {!isOwn && showAvatar && <span className="text-xs font-medium text-gray-600">{SUPPORT_NAME}</span>}

        <p
          className={cn(
            "rounded-2xl px-3 py-2 text-sm leading-relaxed break-words whitespace-pre-wrap",
            isOwn
              ? "rounded-br-sm bg-primary text-primary-foreground"
              : "rounded-bl-sm bg-white text-gray-800 shadow-xs",
            message.localStatus === "sending" && "opacity-70",
            message.localStatus === "failed" && "border border-danger bg-danger-light",
          )}
        >
          {message.content}
        </p>

        <div className="flex items-center gap-2 text-[11px] text-gray-500">
          <time dateTime={message.createdAt}>{formatMessageTime(message.createdAt)}</time>
          {isOwn && <OwnStatus message={message} onRetry={onRetry} onDiscard={onDiscard} />}
        </div>
      </div>
    </div>
  );
}
