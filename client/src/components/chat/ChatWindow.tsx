import { useAppDispatch } from "@/redux/hooks";
import { closeChat } from "@/redux/slices/chatSlice";
import { useChatSession } from "@/hooks/useChat";

import ChatHeader from "./ChatHeader";
import ChatInput from "./ChatInput";
import ChatMessageList from "./ChatMessageList";

/** Hộp thoại chat nổi của khách đã đăng nhập (logic dùng chung với trang /profile/chat qua useChatSession) */
export default function ChatWindow() {
  const dispatch = useAppDispatch();
  const { status, isClosed, onSend, inputDisabled, listProps } = useChatSession();

  return (
    <section
      role="dialog"
      aria-label="Chat với Electro Support"
      className="fixed inset-x-3 bottom-3 z-50 flex h-[min(34rem,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-lg sm:inset-x-auto sm:right-6 sm:bottom-36 sm:w-96 sm:h-[min(34rem,calc(100dvh-10rem))]"
    >
      <ChatHeader status={status} onMinimize={() => dispatch(closeChat())} />

      <ChatMessageList {...listProps} />

      {isClosed && (
        <p className="border-t border-border bg-accent px-4 py-2 text-center text-xs text-gray-700">
          Cuộc trò chuyện này đã được đóng. Gửi tin nhắn mới để mở lại.
        </p>
      )}

      <ChatInput onSend={onSend} disabled={inputDisabled} />
    </section>
  );
}
