/*
Hằng số + hàm chuyển dữ liệu dùng chung cho chat (REST và Socket.IO).

Quy tắc quan trọng: phía KHÁCH HÀNG không bao giờ nhận danh tính admin.
Mọi dữ liệu gửi cho khách đi qua DTO với `forAdmin = false`.
*/

export const CHAT_EVENTS = {
  // client -> server
  JOIN: "conversation:join",
  LEAVE: "conversation:leave",
  SEND: "message:send",
  AUTH_REFRESH: "auth:refresh",
  // server -> client
  MESSAGE_NEW: "message:new",
  MESSAGES_READ: "messages:read",
  CONVERSATION_UPDATED: "conversation:updated",
  SUPPORT_PRESENCE: "support:presence",
  USER_PRESENCE: "presence:user",
};

export const CHAT_ROOMS = {
  /** Mọi socket của các admin đang đăng nhập */
  admins: "admins",
  /** Mọi socket của các khách đang đăng nhập */
  users: "users",
  /** Mọi tab của một tài khoản (user hoặc admin) */
  user: (userId) => `user:${userId}`,
  /** Thành viên được phép của một conversation: chủ conversation + admin đang mở nó */
  conversation: (conversationId) => `conversation:${conversationId}`,
};

const LAST_MESSAGE_PREVIEW_LENGTH = 200;

export const makePreview = (content) =>
  content.length > LAST_MESSAGE_PREVIEW_LENGTH
    ? `${content.slice(0, LAST_MESSAGE_PREVIEW_LENGTH)}…`
    : content;

/** Giá trị populate (có email) khác ObjectId thuần – ObjectId cũng có `_id` nên không dựa vào đó */
const isPopulated = (value) => value && typeof value === "object" && "email" in value;

export const getOwnerId = (conversation) => {
  const owner = conversation.user;
  if (!owner) return null;
  return String(isPopulated(owner) ? owner._id : owner);
};

export const toMessageDTO = (message, { forAdmin = false } = {}) => {
  const sender = message.sender && typeof message.sender === "object" && "name" in message.sender
    ? message.sender
    : null;

  return {
    id: String(message._id),
    conversationId: String(message.conversation),
    senderRole: message.senderRole,
    content: message.content,
    isRead: Boolean(message.isRead),
    readAt: message.readAt ?? null,
    createdAt: message.createdAt,
    sender:
      forAdmin && sender
        ? { id: String(sender._id), name: sender.name, avatar: sender.avatar ?? null }
        : null,
  };
};

export const toConversationDTO = (conversation, { forAdmin = false, isOnline = false } = {}) => {
  const unread = forAdmin ? conversation.unreadCount?.admin : conversation.unreadCount?.user;
  const last = conversation.lastMessage;

  const dto = {
    id: String(conversation._id),
    status: conversation.status,
    // Đếm theo phía người xem; kẹp >= 0 phòng trường hợp lệch số tạm thời
    unreadCount: Math.max(0, unread ?? 0),
    lastMessage: last?.createdAt
      ? {
          content: last.content,
          senderRole: last.senderRole,
          createdAt: last.createdAt,
          ...(forAdmin && { senderName: last.senderName ?? null }),
        }
      : null,
    lastMessageAt: conversation.lastMessageAt ?? null,
    createdAt: conversation.createdAt,
    closedAt: conversation.closedAt ?? null,
  };

  if (forAdmin) {
    const owner = conversation.user;
    dto.user = isPopulated(owner)
      ? {
          id: String(owner._id),
          name: owner.name,
          email: owner.email,
          avatar: owner.avatar ?? null,
          isOnline,
        }
      : { id: owner ? String(owner) : null, name: "Người dùng đã bị xóa", email: "", avatar: null, isOnline: false };
  }

  return dto;
};
