export type ChatSenderRole = "user" | "admin";
export type ConversationStatus = "open" | "closed";

export interface ChatSender {
  id: string;
  name: string;
  avatar: string | null;
}

/** Phía admin thấy đầy đủ người gửi (tên admin nào đã trả lời) */
export interface ChatMessage {
  id: string;
  conversationId: string;
  senderRole: ChatSenderRole;
  content: string;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
  sender: ChatSender | null;
  /** Chỉ có ở tin đang gửi / gửi lỗi (cục bộ, server không trả) */
  localStatus?: "sending" | "failed";
  localError?: string;
}

export interface ConversationUser {
  id: string | null;
  name: string;
  email: string;
  avatar: string | null;
  isOnline: boolean;
}

export interface Conversation {
  id: string;
  status: ConversationStatus;
  /** Số tin của khách chưa admin nào đọc (dùng chung cho mọi admin) */
  unreadCount: number;
  lastMessage: {
    content: string;
    senderRole: ChatSenderRole;
    senderName: string | null;
    createdAt: string;
  } | null;
  lastMessageAt: string | null;
  createdAt: string;
  closedAt: string | null;
  user: ConversationUser;
}

export type ConversationStatusFilter = "all" | ConversationStatus;

export interface ConversationListParams {
  search: string;
  status: ConversationStatusFilter;
  unreadOnly: boolean;
  limit: number;
}

export interface ConversationListResult {
  items: Conversation[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
  summary: { total: number; open: number; closed: number; unread: number };
}

export interface UnreadSummary {
  conversations: number;
  messages: number;
}

export interface MessagesPage {
  items: ChatMessage[];
  hasMore: boolean;
}

/* ---------- Sự kiện Socket.IO ---------- */

export interface MessageNewPayload {
  message: ChatMessage;
  conversation: Conversation;
}

export interface ConversationUpdatedPayload {
  conversation: Conversation;
  reason: "message" | "reopened" | "read" | "status";
}

export interface MessagesReadPayload {
  conversationId: string;
  readerRole: ChatSenderRole;
  readAt: string;
}

export interface UserPresencePayload {
  userId: string;
  online: boolean;
}

export interface SendMessageResult {
  message: ChatMessage;
  conversation: Conversation;
}

export type SocketAck<T extends object = object> =
  | ({ ok: true } & T)
  | { ok: false; error: string; code: string };
