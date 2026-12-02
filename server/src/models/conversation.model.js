import mongoose from "mongoose";

export const CONVERSATION_STATUSES = ["open", "closed"];

/**
 * Cuộc hội thoại giữa MỘT khách hàng (role `user`) và bộ phận hỗ trợ Electro Support.
 * Mỗi user đúng một conversation (unique index trên `user`); mọi admin đều xem và trả lời được.
 *
 * `lastMessage` và `unreadCount` là dữ liệu phi chuẩn hóa để danh sách conversation
 * của admin tải nhanh, không phải đếm/đọc bảng messages mỗi lần.
 */
const conversationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    status: { type: String, enum: CONVERSATION_STATUSES, default: "open" },

    lastMessage: {
      content: { type: String, default: null },
      sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
      senderRole: { type: String, enum: ["user", "admin", null], default: null },
      // Tên người gửi tại thời điểm gửi (chỉ phía admin được xem)
      senderName: { type: String, default: null },
      createdAt: { type: Date, default: null },
    },
    // null = chưa có tin nhắn nào (conversation mới tạo khi user mở hộp chat)
    lastMessageAt: { type: Date, default: null },

    // Số tin nhắn chưa đọc của từng phía:
    //  - user  : tin của Electro Support mà khách chưa đọc
    //  - admin : tin của khách mà (chưa admin nào) đã đọc – dùng chung cho mọi admin
    unreadCount: {
      user: { type: Number, default: 0, min: 0 },
      admin: { type: Number, default: 0, min: 0 },
    },

    closedAt: { type: Date, default: null },
    closedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true, versionKey: false },
);

// Mỗi user chỉ có một conversation
conversationSchema.index({ user: 1 }, { unique: true });
// Danh sách của admin: mới nhắn trước, lọc theo trạng thái
conversationSchema.index({ lastMessageAt: -1 });
conversationSchema.index({ status: 1, lastMessageAt: -1 });
// Lọc "chưa đọc" và đếm tổng số chưa đọc của admin
conversationSchema.index({ "unreadCount.admin": 1, lastMessageAt: -1 });

export default mongoose.model("Conversation", conversationSchema);
