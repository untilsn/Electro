import { useLayoutEffect, useRef } from "react";
import { ChatCircleDots, CircleNotch } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { SUPPORT_NAME } from "@/constants/chatConstant";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types/chat";
import { formatDayLabel, isSameDayValue } from "@/utils/chatFormat";

import ChatMessageBubble from "./ChatMessageBubble";

/** Cách đáy tối đa (px) vẫn coi là "đang đọc tin mới nhất" -> có tin mới thì tự cuộn xuống */
const STICK_THRESHOLD = 80;

interface ChatMessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
  isError: boolean;
  onReload: () => void;
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
  onRetry?: (message: ChatMessage) => void;
  onDiscard?: (message: ChatMessage) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
}

/** Danh sách tin nhắn có cuộn: tự cuộn xuống tin mới, giữ vị trí khi tải tin cũ hơn */
export default function ChatMessageList({
  messages,
  isLoading,
  isError,
  onReload,
  hasMore,
  isLoadingMore,
  onLoadMore,
  onRetry,
  onDiscard,
  emptyTitle = "Xin chào, chúng tôi có thể giúp gì cho bạn?",
  emptyDescription = `Hãy gửi tin nhắn, ${SUPPORT_NAME} sẽ phản hồi sớm nhất.`,
  className,
}: ChatMessageListProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);
  const firstIdRef = useRef<string | undefined>(undefined);
  const lastIdRef = useRef<string | undefined>(undefined);
  const heightRef = useRef(0);

  useLayoutEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const firstId = messages[0]?.id;
    const last = messages.at(-1);
    const lastId = last?.id;

    const isFirstRender = lastIdRef.current === undefined;
    const prepended = !isFirstRender && firstId !== firstIdRef.current && lastId === lastIdRef.current;

    if (prepended) {
      // Tải thêm tin cũ ở phía trên: giữ nguyên vị trí đang đọc
      element.scrollTop += element.scrollHeight - heightRef.current;
    } else if (lastId !== lastIdRef.current) {
      const isOwnMessage = last?.senderRole === "user";
      if (isFirstRender || stickToBottomRef.current || isOwnMessage) {
        element.scrollTop = element.scrollHeight;
      }
    }

    firstIdRef.current = firstId;
    lastIdRef.current = lastId;
    heightRef.current = element.scrollHeight;
  }, [messages]);

  const handleScroll = () => {
    const element = containerRef.current;
    if (!element) return;
    stickToBottomRef.current =
      element.scrollHeight - element.scrollTop - element.clientHeight < STICK_THRESHOLD;
  };

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      role="log"
      aria-live="polite"
      aria-label={`Tin nhắn với ${SUPPORT_NAME}`}
      className={cn("flex-1 space-y-2 overflow-y-auto bg-gray-100 px-3 py-4", className)}
    >
      {isLoading && (
        <div role="status" aria-label="Đang tải tin nhắn" className="flex justify-center py-10">
          <CircleNotch className="size-6 animate-spin text-primary" />
        </div>
      )}

      {isError && (
        <div role="alert" className="flex flex-col items-center gap-3 py-10 text-center">
          <p className="text-sm text-gray-600">Không thể tải tin nhắn.</p>
          <Button variant="outline" size="sm" onClick={onReload}>
            Thử lại
          </Button>
        </div>
      )}

      {!isLoading && !isError && hasMore && (
        <div className="flex justify-center pb-2">
          <Button variant="ghost" size="sm" onClick={onLoadMore} disabled={isLoadingMore}>
            {isLoadingMore && <CircleNotch className="animate-spin" aria-hidden="true" />}
            Xem tin nhắn cũ hơn
          </Button>
        </div>
      )}

      {!isLoading && !isError && messages.length === 0 && (
        <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
          <ChatCircleDots className="size-10 text-gray-400" weight="duotone" aria-hidden="true" />
          <p className="text-sm font-medium text-gray-800">{emptyTitle}</p>
          <p className="text-xs text-gray-500">{emptyDescription}</p>
        </div>
      )}

      {messages.map((message, index) => {
        const previous = messages[index - 1];
        const newDay = !previous || !isSameDayValue(previous.createdAt, message.createdAt);
        const startsGroup = newDay || previous.senderRole !== message.senderRole;

        return (
          <div key={message.id} className={cn("space-y-2", startsGroup && index > 0 && "pt-2")}>
            {newDay && (
              <div className="flex justify-center py-1">
                <span className="rounded-full bg-gray-300/60 px-3 py-0.5 text-[11px] text-gray-600">
                  {formatDayLabel(message.createdAt)}
                </span>
              </div>
            )}
            <ChatMessageBubble
              message={message}
              showAvatar={startsGroup}
              onRetry={onRetry}
              onDiscard={onDiscard}
            />
          </div>
        );
      })}
    </div>
  );
}
