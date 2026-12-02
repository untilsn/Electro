import { ADMIN_ENDPOINTS } from "@/api/endpoints";
import axiosAdmin from "@/lib/axios";
import type {
  Conversation,
  ConversationListParams,
  ConversationListResult,
  ConversationStatus,
  MessagesPage,
  UnreadSummary,
} from "@/types/chat";

const BASE = ADMIN_ENDPOINTS.conversations;

const unwrap = <T>(promise: Promise<{ data: { data: T } }>) => promise.then((res) => res.data.data);

/** Quản lý conversation qua REST. Gửi tin nhắn đi qua Socket.IO (lib/socket.ts). */
export const chatApi = {
  list: async (params: ConversationListParams): Promise<ConversationListResult> => {
    const { data } = await axiosAdmin.get<{
      data: Conversation[];
      pagination: ConversationListResult["pagination"];
      summary: ConversationListResult["summary"];
    }>(BASE, { params: { ...params, search: params.search || undefined } });

    return { items: data.data, pagination: data.pagination, summary: data.summary };
  },

  unreadSummary: () => unwrap<UnreadSummary>(axiosAdmin.get(`${BASE}/unread-summary`)),

  get: (id: string) => unwrap<Conversation>(axiosAdmin.get(`${BASE}/${id}`)),

  getMessages: async (id: string, params: { before?: string; limit?: number } = {}): Promise<MessagesPage> => {
    const { data } = await axiosAdmin.get<{ data: MessagesPage["items"]; hasMore: boolean }>(
      `${BASE}/${id}/messages`,
      { params },
    );
    return { items: data.data, hasMore: data.hasMore };
  },

  markRead: (id: string) => unwrap<Conversation>(axiosAdmin.patch(`${BASE}/${id}/read`)),

  setStatus: (id: string, status: ConversationStatus) =>
    unwrap<Conversation>(axiosAdmin.patch(`${BASE}/${id}/status`, { status })),
};
