import { useChatSession } from "@/hooks/useChat";

import ChatHeader from "./ChatHeader";
import ChatInput from "./ChatInput";
import ChatMessageList from "./ChatMessageList";

/**
 * Khung chat với Electro Support nhúng thẳng vào trang /profile/chat
 * (cùng cấp với account, orders, coupons). Dùng chung dữ liệu với hộp chat nổi nên tin luôn đồng bộ.
 */
export default function ChatPanel() {
  const { status, isClosed, onSend, inputDisabled, listProps } = useChatSession();

  return (
    <div className="flex h-[min(40rem,calc(100dvh-14rem))] min-h-[26rem] flex-col overflow-hidden border border-border bg-white">
      <ChatHeader status={status} />

      <ChatMessageList {...listProps} />

      {isClosed && (
        <p className="border-t border-border bg-accent px-4 py-2 text-center text-xs text-gray-700">
          Cuộc trò chuyện này đã được đóng. Gửi tin nhắn mới để mở lại.
        </p>
      )}

      <ChatInput onSend={onSend} disabled={inputDisabled} />
    </div>
  );
}
