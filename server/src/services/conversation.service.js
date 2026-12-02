import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";
import AppError from "../utils/error.util.js";
import { makePreview } from "../utils/chat.util.js";
import { escapeRegex } from "../utils/mongo.util.js";

const USER_FIELDS = "name email avatar";

/* =========================================================
   Conversation của khách hàng
   ========================================================= */

/** Conversation của user, chưa có thì trả null (không tạo – tránh tạo hàng loạt khi user chỉ đăng nhập) */
export const findMyConversation = (userId) => Conversation.findOne({ user: userId }).lean();

/** Lấy hoặc tạo conversation của user. Unique index chặn tạo trùng khi 2 request đến cùng lúc. */
export const getOrCreateConversation = async (userId) => {
  const existing = await Conversation.findOne({ user: userId });
  if (existing) return existing;

  try {
    return await Conversation.create({ user: userId });
  } catch (error) {
    if (error?.code === 11000) return Conversation.findOne({ user: userId });
    throw error;
  }
};

/* =========================================================
   Gửi tin nhắn (chỉ gọi từ Socket handler)
   ========================================================= */

/**
 * Lưu tin nhắn + cập nhật conversation.
 * `sender` do server dựng từ JWT/DB ({ id, role, name, avatar }), không lấy từ client.
 *  - Khách: luôn gửi vào conversation của chính mình (tự tạo nếu chưa có); gửi vào
 *    conversation đang đóng thì tự mở lại.
 *  - Admin: phải chỉ rõ conversation; conversation đã đóng thì không gửi được.
 */
export const createMessage = async ({ sender, conversationId, content }) => {
  const isFromUser = sender.role === "user";

  let conversation;
  if (isFromUser) {
    conversation = await getOrCreateConversation(sender.id);
  } else {
    if (!conversationId) throw new AppError(400, "Thiếu cuộc hội thoại cần trả lời.");
    conversation = await Conversation.findById(conversationId);
    if (!conversation) throw new AppError(404, "Không tìm thấy cuộc hội thoại.");
    if (conversation.status === "closed") {
      throw new AppError(409, "Cuộc hội thoại đã đóng. Hãy mở lại để trả lời.", {
        code: "CONVERSATION_CLOSED",
      });
    }
  }

  const reopened = isFromUser && conversation.status === "closed";

  const message = await Message.create({
    conversation: conversation._id,
    sender: sender.id,
    senderRole: sender.role,
    content,
  });

  const updated = await Conversation.findByIdAndUpdate(
    conversation._id,
    {
      $set: {
        lastMessage: {
          content: makePreview(message.content),
          sender: sender.id,
          senderRole: sender.role,
          senderName: sender.name,
          createdAt: message.createdAt,
        },
        lastMessageAt: message.createdAt,
        ...(reopened && { status: "open", closedAt: null, closedBy: null }),
      },
      $inc: { [isFromUser ? "unreadCount.admin" : "unreadCount.user"]: 1 },
    },
    { returnDocument: "after" },
  )
    .populate("user", USER_FIELDS)
    .lean();

  return {
    // Gắn thông tin người gửi (đã biết) để khỏi phải truy vấn lại
    message: {
      ...message.toObject(),
      sender: { _id: sender.id, name: sender.name, avatar: sender.avatar ?? null },
    },
    conversation: updated,
    reopened,
  };
};

/* =========================================================
   Lịch sử tin nhắn
   ========================================================= */

/** Tin nhắn cũ dần theo con trỏ `before`; trả về theo thứ tự thời gian tăng dần */
export const getMessages = async ({ conversationId, before, limit, forAdmin }) => {
  const query = Message.find({
    conversation: conversationId,
    ...(before && { _id: { $lt: before } }),
  })
    .sort({ _id: -1 })
    .limit(limit + 1); // lấy dư 1 tin để biết còn tin cũ hơn không

  if (forAdmin) query.populate("sender", "name avatar");

  const rows = await query.lean();
  const hasMore = rows.length > limit;

  return { messages: rows.slice(0, limit).reverse(), hasMore };
};

/* =========================================================
   Đánh dấu đã đọc
   ========================================================= */

/**
 * `readerRole` là phía ĐỌC: admin đọc tin của khách, khách đọc tin của Support.
 * Số chưa đọc giảm đúng bằng số tin vừa được đánh dấu (không đặt thẳng về 0)
 * nên một tin vừa đến trong lúc đang đánh dấu không bị mất khỏi bộ đếm.
 */
export const markRead = async ({ conversationId, readerRole }) => {
  const readAt = new Date();
  const counterField = readerRole === "admin" ? "unreadCount.admin" : "unreadCount.user";

  const result = await Message.updateMany(
    {
      conversation: conversationId,
      senderRole: readerRole === "admin" ? "user" : "admin",
      isRead: false,
    },
    { $set: { isRead: true, readAt } },
  );
  const count = result.modifiedCount ?? 0;

  if (count > 0) {
    await Conversation.updateOne({ _id: conversationId }, { $inc: { [counterField]: -count } });
  } else {
    // Không còn tin nào chưa đọc: đưa bộ đếm về 0 nếu đang lệch
    await Conversation.updateOne(
      { _id: conversationId, [counterField]: { $ne: 0 } },
      { $set: { [counterField]: 0 } },
    );
  }

  const conversation = await Conversation.findById(conversationId).populate("user", USER_FIELDS).lean();
  return { conversation, count, readAt };
};

/* =========================================================
   Admin
   ========================================================= */

export const getConversationForAdmin = async (id) => {
  const conversation = await Conversation.findById(id).populate("user", USER_FIELDS).lean();
  if (!conversation) throw new AppError(404, "Không tìm thấy cuộc hội thoại.");
  return conversation;
};

/** Danh sách conversation (chỉ những cái đã có tin nhắn), mới nhắn lên đầu */
export const listConversations = async ({ page, limit, search, status, unreadOnly }) => {
  const filter = { lastMessageAt: { $ne: null } };

  if (status !== "all") filter.status = status;
  if (unreadOnly) filter["unreadCount.admin"] = { $gt: 0 };

  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    const users = await User.find({ role: "user", $or: [{ name: regex }, { email: regex }] })
      .select("_id")
      .limit(500)
      .lean();
    filter.user = { $in: users.map((user) => user._id) };
  }

  const [items, total, counts] = await Promise.all([
    Conversation.find(filter)
      .sort({ lastMessageAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user", USER_FIELDS)
      .lean(),
    Conversation.countDocuments(filter),
    Conversation.aggregate([
      { $match: { lastMessageAt: { $ne: null } } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          open: { $sum: { $cond: [{ $eq: ["$status", "open"] }, 1, 0] } },
          closed: { $sum: { $cond: [{ $eq: ["$status", "closed"] }, 1, 0] } },
          unread: { $sum: { $cond: [{ $gt: ["$unreadCount.admin", 0] }, 1, 0] } },
        },
      },
    ]),
  ]);

  const { total: all = 0, open = 0, closed = 0, unread = 0 } = counts[0] ?? {};

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    summary: { total: all, open, closed, unread },
  };
};

/** Số conversation đang có tin chưa đọc (badge trên menu admin) */
export const getUnreadSummary = async () => {
  const [row] = await Conversation.aggregate([
    { $match: { "unreadCount.admin": { $gt: 0 } } },
    { $group: { _id: null, conversations: { $sum: 1 }, messages: { $sum: "$unreadCount.admin" } } },
  ]);

  return { conversations: row?.conversations ?? 0, messages: row?.messages ?? 0 };
};

/** Đóng / mở lại conversation */
export const setStatus = async ({ conversationId, status, adminId }) => {
  const conversation = await Conversation.findByIdAndUpdate(
    conversationId,
    status === "closed"
      ? { $set: { status, closedAt: new Date(), closedBy: adminId } }
      : { $set: { status, closedAt: null, closedBy: null } },
    { returnDocument: "after" },
  )
    .populate("user", USER_FIELDS)
    .lean();

  if (!conversation) throw new AppError(404, "Không tìm thấy cuộc hội thoại.");
  return conversation;
};
