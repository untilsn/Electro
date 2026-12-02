import { emitConversationUpdated, emitMessagesRead } from "../socket/chat.emitter.js";
import { isUserOnline } from "../socket/presence.js";
import {
  findMyConversation,
  getConversationForAdmin,
  getMessages,
  getOrCreateConversation,
  getUnreadSummary,
  listConversations,
  markRead,
  setStatus,
} from "../services/conversation.service.js";
import { getOwnerId, toConversationDTO, toMessageDTO } from "../utils/chat.util.js";

/*
Chỉ có các thao tác dữ liệu ở đây. GỬI tin nhắn đi qua Socket.IO (socket/chat.socket.js).
Sau mỗi thay đổi, controller phát sự kiện realtime để các thiết bị khác cập nhật theo.
*/

// `req.user` do middleware authenticate gắn vào

const toAdminDTO = (conversation) =>
  toConversationDTO(conversation, {
    forAdmin: true,
    isOnline: isUserOnline(getOwnerId(conversation)),
  });

// ------------------------------------------------------------ Khách hàng

// GET /api/conversations/me – chưa từng chat thì data = null
export const getMyConversationController = async (req, res, next) => {
  try {
    const conversation = await findMyConversation(req.user._id);

    return res.status(200).json({
      success: true,
      data: conversation ? toConversationDTO(conversation) : null,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/conversations/me – lấy hoặc tạo conversation của chính mình
export const getOrCreateMyConversationController = async (req, res, next) => {
  try {
    const conversation = await getOrCreateConversation(req.user._id);

    return res.status(200).json({
      success: true,
      data: toConversationDTO(conversation.toObject()),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/conversations/me/messages?before=&limit=
export const getMyMessagesController = async (req, res, next) => {
  try {
    const conversation = await findMyConversation(req.user._id);
    if (!conversation) {
      return res.status(200).json({ success: true, data: [], hasMore: false });
    }

    const { messages, hasMore } = await getMessages({
      conversationId: conversation._id,
      ...req.validated.query,
      forAdmin: false,
    });

    return res.status(200).json({
      success: true,
      data: messages.map((message) => toMessageDTO(message)),
      hasMore,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/conversations/me/read – khách đã đọc tin của Support
export const markMyConversationReadController = async (req, res, next) => {
  try {
    const mine = await findMyConversation(req.user._id);
    if (!mine) return res.status(200).json({ success: true, data: null });

    const { conversation, count, readAt } = await markRead({
      conversationId: mine._id,
      readerRole: "user",
    });

    if (count > 0) emitMessagesRead({ conversation, readerRole: "user", readAt });
    emitConversationUpdated(conversation, "read", { toAdmins: false });

    return res.status(200).json({ success: true, data: toConversationDTO(conversation) });
  } catch (error) {
    next(error);
  }
};

// ------------------------------------------------------------ Admin

// GET /api/admin/conversations
export const getAdminConversationsController = async (req, res, next) => {
  try {
    const { items, pagination, summary } = await listConversations(req.validated.query);

    return res.status(200).json({
      success: true,
      data: items.map(toAdminDTO),
      pagination,
      summary,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/conversations/unread-summary
export const getAdminUnreadSummaryController = async (req, res, next) => {
  try {
    return res.status(200).json({ success: true, data: await getUnreadSummary() });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/conversations/:id
export const getAdminConversationController = async (req, res, next) => {
  try {
    const conversation = await getConversationForAdmin(req.params.id);

    return res.status(200).json({ success: true, data: toAdminDTO(conversation) });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/conversations/:id/messages?before=&limit=
export const getAdminMessagesController = async (req, res, next) => {
  try {
    await getConversationForAdmin(req.params.id);

    const { messages, hasMore } = await getMessages({
      conversationId: req.params.id,
      ...req.validated.query,
      forAdmin: true,
    });

    return res.status(200).json({
      success: true,
      data: messages.map((message) => toMessageDTO(message, { forAdmin: true })),
      hasMore,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/conversations/:id/read – một admin đọc = cả nhóm admin coi như đã đọc
export const markAdminConversationReadController = async (req, res, next) => {
  try {
    await getConversationForAdmin(req.params.id);

    const { conversation, count, readAt } = await markRead({
      conversationId: req.params.id,
      readerRole: "admin",
    });

    if (count > 0) emitMessagesRead({ conversation, readerRole: "admin", readAt });
    emitConversationUpdated(conversation, "read", { toUser: false });

    return res.status(200).json({ success: true, data: toAdminDTO(conversation) });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/conversations/:id/status – đóng / mở lại
export const updateConversationStatusController = async (req, res, next) => {
  try {
    const conversation = await setStatus({
      conversationId: req.params.id,
      status: req.body.status,
      adminId: req.user._id,
    });

    emitConversationUpdated(conversation, "status");

    return res.status(200).json({
      success: true,
      message: req.body.status === "closed" ? "Đã đóng cuộc hội thoại" : "Đã mở lại cuộc hội thoại",
      data: toAdminDTO(conversation),
    });
  } catch (error) {
    next(error);
  }
};
