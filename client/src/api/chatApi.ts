import { axiosClient } from "@/lib/axios";
import type { ChatConversation, ChatMessage, MessagesPage } from "@/types/chat";

import { CHAT_ENDPOINTS } from "./endpoints";

interface ConversationResponse {
  success: boolean;
  data: ChatConversation | null;
}

interface MessagesResponse {
  success: boolean;
  data: ChatMessage[];
  hasMore: boolean;
}

export const chatApi = {
  /** Conversation của tôi; null nếu chưa từng chat */
  getConversation: () =>
    axiosClient.get<ConversationResponse>(CHAT_ENDPOINTS.conversation).then((res) => res.data.data),

  /** Tạo (nếu chưa có) rồi trả về conversation của tôi */
  ensureConversation: () =>
    axiosClient.post<ConversationResponse>(CHAT_ENDPOINTS.conversation).then((res) => res.data.data),

  /** Lấy lùi theo con trỏ `before` (id tin cũ nhất đang có); không truyền = trang mới nhất */
  getMessages: (params: { before?: string; limit?: number } = {}): Promise<MessagesPage> =>
    axiosClient
      .get<MessagesResponse>(CHAT_ENDPOINTS.messages, { params })
      .then((res) => ({ items: res.data.data, hasMore: res.data.hasMore })),

  /** Báo đã đọc tin của Electro Support */
  markRead: () =>
    axiosClient.patch<ConversationResponse>(CHAT_ENDPOINTS.read).then((res) => res.data.data),
};
