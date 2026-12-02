import mongoose from "mongoose";

export const MESSAGE_MAX_LENGTH = 2000;
export const MESSAGE_SENDER_ROLES = ["user", "admin"];

/**
 * Một tin nhắn văn bản trong conversation.
 * `sender` luôn là User ObjectId thật (kể cả admin) để admin biết ai đã trả lời;
 * phía khách hàng không bao giờ nhận thông tin này (xem toMessageDTO).
 *
 * Đã đọc = phía NHẬN đã mở cuộc hội thoại. Tin của khách được tính là đã đọc
 * khi một admin bất kỳ đọc; tin của Support được tính là đã đọc khi khách đọc.
 */
const messageSchema = new mongoose.Schema(
  {
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: "Conversation", required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    senderRole: { type: String, enum: MESSAGE_SENDER_ROLES, required: true },
    content: { type: String, required: true, trim: true, maxlength: MESSAGE_MAX_LENGTH },
    isRead: { type: Boolean, default: false },
    readAt: { type: Date, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);

// Lịch sử một conversation, phân trang lùi theo _id (_id tăng dần theo thời gian)
messageSchema.index({ conversation: 1, _id: -1 });
// Đánh dấu đã đọc: tin chưa đọc của một phía trong một conversation
messageSchema.index({ conversation: 1, senderRole: 1, isRead: 1 });

export default mongoose.model("Message", messageSchema);
