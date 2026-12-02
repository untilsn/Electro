import { ChatsCircle } from "@phosphor-icons/react";
import { useParams } from "react-router-dom";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import ChatPane from "./components/ChatPane";
import ConversationListPane from "./components/ConversationListPane";

/**
 * Quản lý tin nhắn khách hàng: danh sách conversation (trái) + khung chat (phải).
 * Conversation đang xem nằm trên URL (/messages/:id) nên refresh hoặc gửi link cho admin khác đều được.
 * Màn hình nhỏ: hiện một cột tại một thời điểm (danh sách hoặc khung chat).
 */
export default function MessagesPage() {
  const { id } = useParams<{ id?: string }>();

  return (
    <Card className="flex h-[calc(100dvh-8.5rem)] min-h-[32rem] overflow-hidden p-0">
      <aside
        aria-label="Danh sách cuộc hội thoại"
        className={cn(
          "w-full shrink-0 border-border/60 lg:block lg:w-96 lg:border-r",
          id ? "hidden" : "block",
        )}
      >
        <ConversationListPane activeId={id} />
      </aside>

      <section
        aria-label="Cuộc hội thoại"
        className={cn("min-w-0 flex-1 lg:block", id ? "block" : "hidden")}
      >
        {id ? (
          // key: đổi conversation thì dựng lại khung chat (cuộn, ô nhập, room socket) từ đầu
          <ChatPane key={id} conversationId={id} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-muted-foreground">
            <ChatsCircle className="size-14" weight="duotone" />
            <p className="font-medium text-foreground">Chọn một cuộc hội thoại</p>
            <p className="text-sm">Khách hàng sẽ chỉ thấy bạn với tên "Electro Support".</p>
          </div>
        )}
      </section>
    </Card>
  );
}
