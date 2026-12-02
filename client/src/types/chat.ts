export type ChatSenderRole = "user" | "admin";
export type ConversationStatus = "open" | "closed";

/**
 * Tin nhắn phía khách hàng. `senderRole: "admin"` luôn hiển thị là "Electro Support":
 * server không gửi danh tính admin xuống client này.
 */
export interface ChatMessage {
  id: string;
  conversationId: string;
  senderRole: ChatSenderRole;
  content: string;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
  /** Chỉ có ở tin đang gửi / gửi lỗi (chỉ tồn tại trên máy này, server không trả) */
  localStatus?: "sending" | "failed";
  localError?: string;
}

export interface ChatConversation {
  id: string;
  status: ConversationStatus;
  /** Số tin của Electro Support mà bạn chưa đọc */
  unreadCount: number;
  lastMessage: { content: string; senderRole: ChatSenderRole; createdAt: string } | null;
  lastMessageAt: string | null;
  createdAt: string;
  closedAt: string | null;
}

/** Một trang lịch sử, tin nhắn xếp theo thời gian tăng dần */
export interface MessagesPage {
  items: ChatMessage[];
  hasMore: boolean;
}

/* ---------- Sự kiện Socket.IO (khớp server/src/utils/chat.util.js) ---------- */

export interface MessageNewPayload {
  message: ChatMessage;
  conversation: ChatConversation;
}

export interface ConversationUpdatedPayload {
  conversation: ChatConversation;
  reason: string;
}

export interface MessagesReadPayload {
  conversationId: string;
  readerRole: ChatSenderRole;
  readAt: string;
}

export interface SupportPresencePayload {
  online: boolean;
}

export interface SendMessageResult {
  message: ChatMessage;
  conversation: ChatConversation;
}

/** Server trả lời mọi sự kiện client gửi (ack) theo dạng này */
export type SocketAck<T extends object = object> =
  | ({ ok: true } & T)
  | { ok: false; error: string; code: string };
