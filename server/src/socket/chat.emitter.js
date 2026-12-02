import { CHAT_EVENTS, CHAT_ROOMS, getOwnerId, toConversationDTO, toMessageDTO } from "../utils/chat.util.js";
import { isUserOnline } from "./presence.js";
import { getIO } from "./socket.instance.js";

/*
Phát sự kiện chat tới đúng người nhận. Dùng cho cả Socket handler lẫn REST controller.

Phân tách dữ liệu theo người nhận:
  - admin  : đầy đủ (tên admin gửi, thông tin khách)
  - khách  : đã lược bỏ danh tính admin (xem toMessageDTO / toConversationDTO)
Vì hai bên có payload khác nhau nên không phát chung một sự kiện vào cả room.
*/

/** Tin nhắn mới đã lưu xong */
export const emitMessageCreated = ({ message, conversation, reopened = false }) => {
  const io = getIO();
  if (!io) return;

  const ownerId = getOwnerId(conversation);
  const conversationRoom = CHAT_ROOMS.conversation(String(conversation._id));
  const ownerRoom = CHAT_ROOMS.user(ownerId);

  const adminConversation = toConversationDTO(conversation, {
    forAdmin: true,
    isOnline: isUserOnline(ownerId),
  });

  // Admin đang mở conversation này: nhận tin + thông tin conversation
  io.to(conversationRoom).except(ownerRoom).emit(CHAT_EVENTS.MESSAGE_NEW, {
    message: toMessageDTO(message, { forAdmin: true }),
    conversation: adminConversation,
  });

  // Mọi tab của khách (kể cả tab vừa gửi)
  io.to(ownerRoom).emit(CHAT_EVENTS.MESSAGE_NEW, {
    message: toMessageDTO(message),
    conversation: toConversationDTO(conversation),
  });

  // Các admin còn lại: chỉ báo có tin mới để cập nhật danh sách + thông báo
  io.to(CHAT_ROOMS.admins)
    .except(conversationRoom)
    .emit(CHAT_EVENTS.CONVERSATION_UPDATED, {
      conversation: adminConversation,
      reason: reopened ? "reopened" : "message",
    });
};

/** Conversation đổi trạng thái / số chưa đọc */
export const emitConversationUpdated = (conversation, reason, { toAdmins = true, toUser = true } = {}) => {
  const io = getIO();
  if (!io) return;

  const ownerId = getOwnerId(conversation);

  if (toAdmins) {
    io.to(CHAT_ROOMS.admins).emit(CHAT_EVENTS.CONVERSATION_UPDATED, {
      conversation: toConversationDTO(conversation, { forAdmin: true, isOnline: isUserOnline(ownerId) }),
      reason,
    });
  }

  if (toUser && ownerId) {
    io.to(CHAT_ROOMS.user(ownerId)).emit(CHAT_EVENTS.CONVERSATION_UPDATED, {
      conversation: toConversationDTO(conversation),
      reason,
    });
  }
};

/** Một phía vừa đọc: phía kia cập nhật dấu "đã xem". Payload không chứa danh tính nên gửi chung được. */
export const emitMessagesRead = ({ conversation, readerRole, readAt }) => {
  const io = getIO();
  if (!io) return;

  const conversationId = String(conversation._id);

  io.to(CHAT_ROOMS.conversation(conversationId))
    .to(CHAT_ROOMS.user(getOwnerId(conversation)))
    .emit(CHAT_EVENTS.MESSAGES_READ, { conversationId, readerRole, readAt });
};

/** Admin đầu tiên online / admin cuối cùng offline -> báo cho mọi khách */
export const emitSupportPresence = (online) => {
  getIO()?.to(CHAT_ROOMS.users).emit(CHAT_EVENTS.SUPPORT_PRESENCE, { online });
};

/** Khách đầu tiên online / cuối cùng offline -> báo cho mọi admin */
export const emitUserPresence = (userId, online) => {
  getIO()?.to(CHAT_ROOMS.admins).emit(CHAT_EVENTS.USER_PRESENCE, { userId, online });
};
