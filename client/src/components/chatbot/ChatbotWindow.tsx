import { useEffect, useRef } from "react";
import { ArrowCounterClockwise, CaretDown, CircleNotch, Sparkle } from "@phosphor-icons/react";

import {
  CHATBOT_GREETING,
  CHATBOT_NAME,
  CHATBOT_SUGGESTIONS,
  CHATBOT_TAGLINE,
} from "@/constants/chatbotConstant";
import { useChatbot } from "@/hooks/useChatbot";
import { cn } from "@/lib/utils";

import ChatbotInput from "./ChatbotInput";
import ChatbotMessageBubble from "./ChatbotMessageBubble";

/** Cách đáy tối đa (px) mà vẫn coi là "đang đọc tin mới nhất" -> tự cuộn theo chữ đang về */
const STICK_THRESHOLD = 80;

interface ChatbotWindowProps {
  userId: string;
  /** Ẩn bằng CSS (không gỡ khỏi cây) để câu trả lời đang về và lịch sử không bị mất khi thu nhỏ */
  visible: boolean;
  onMinimize: () => void;
}

/** Hộp thoại chatbot nổi. Mỗi tài khoản một hội thoại riêng (xem `key` ở ChatbotWidget). */
export default function ChatbotWindow({ userId, visible, onMinimize }: ChatbotWindowProps) {
  const { messages, products, isLoading, statusText, send, stop, reset } = useChatbot(userId);

  const listRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);

  const scrollToBottom = () => {
    const element = listRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  };

  // Có chữ mới thì cuộn xuống, trừ khi khách đang kéo lên đọc đoạn cũ
  useEffect(() => {
    if (stickToBottomRef.current) scrollToBottom();
  }, [messages, statusText, isLoading]);

  // Mở lại hộp chat: luôn về tin mới nhất
  useEffect(() => {
    if (visible) {
      stickToBottomRef.current = true;
      scrollToBottom();
    }
  }, [visible]);

  const lastMessage = messages.at(-1);
  // Đang chờ AI mà chưa có chữ nào -> hiện chấm "đang gõ" hoặc câu mô tả việc đang làm
  const showTyping = isLoading && lastMessage?.role === "assistant" && !lastMessage.content;

  return (
    <section
      role="dialog"
      aria-label={CHATBOT_NAME}
      hidden={!visible}
      className={cn(
        "fixed inset-x-3 bottom-3 z-50 flex h-[min(36rem,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-lg sm:inset-x-auto sm:right-6 sm:bottom-36 sm:h-[min(36rem,calc(100dvh-10rem))] sm:w-[26rem]",
        !visible && "hidden",
      )}
    >
      <header className="flex items-center gap-3 bg-gray-800 px-4 py-3 text-white">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
        >
          <Sparkle className="size-6" weight="fill" />
        </span>

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-base leading-tight font-semibold">{CHATBOT_NAME}</h2>
          <p className="truncate text-xs text-gray-300">{CHATBOT_TAGLINE}</p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={reset}
            aria-label="Bắt đầu cuộc trò chuyện mới"
            title="Cuộc trò chuyện mới"
            className="flex size-8 shrink-0 items-center justify-center rounded-full transition-colors outline-none hover:bg-white/15 focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <ArrowCounterClockwise className="size-5" aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          onClick={onMinimize}
          aria-label="Thu nhỏ hộp chat"
          className="flex size-8 shrink-0 items-center justify-center rounded-full transition-colors outline-none hover:bg-white/15 focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <CaretDown className="size-5" weight="bold" aria-hidden="true" />
        </button>
      </header>

      <div
        ref={listRef}
        onScroll={(event) => {
          const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
          stickToBottomRef.current = scrollHeight - scrollTop - clientHeight < STICK_THRESHOLD;
        }}
        aria-live="polite"
        className="flex-1 space-y-3 overflow-y-auto bg-white p-4"
      >
        <div className="flex items-start gap-2">
          <span
            aria-hidden="true"
            className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-gray-800 text-primary"
          >
            <Sparkle className="size-4" weight="fill" />
          </span>
          <p className="max-w-[88%] rounded-2xl rounded-tl-sm bg-gray-200 px-3.5 py-2.5 text-sm text-gray-800">
            {CHATBOT_GREETING}
          </p>
        </div>

        {messages.length === 0 && (
          <div className="flex flex-wrap gap-2 pl-9">
            {CHATBOT_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => void send(suggestion)}
                className="rounded-full border border-primary bg-accent px-3 py-1.5 text-left text-xs text-gray-800 transition-colors outline-none hover:bg-primary focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {messages.map((message) =>
          // Tin trợ lý còn rỗng (đang chờ chữ đầu tiên) thì chỉ hiện chỉ báo "đang gõ" bên dưới
          message.role === "assistant" && !message.content ? null : (
            <ChatbotMessageBubble key={message.id} message={message} products={products} />
          ),
        )}

        {showTyping && (
          <div className="flex items-center gap-2 pl-9 text-xs text-gray-600" role="status">
            <CircleNotch className="size-4 animate-spin" aria-hidden="true" />
            {statusText ?? "Đang suy nghĩ..."}
          </div>
        )}
      </div>

      <ChatbotInput onSend={(content) => void send(content)} onStop={stop} isLoading={isLoading} />

      <p className="bg-gray-100 px-4 py-1.5 text-center text-[11px] text-gray-500">
        Trợ lý AI có thể nhầm lẫn. Hãy kiểm tra lại giá và thông tin trên trang sản phẩm.
      </p>
    </section>
  );
}
