import mongoose from "mongoose";

/**
 * Mỗi (userId, type) chỉ có đúng 1 document – lưu OTP hiện tại cùng bộ đếm chống spam.
 * OTP KHÔNG lưu dạng plain text, chỉ lưu mã băm HMAC.
 */
const otpSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    type: {
      type: String,
      enum: ["verify_email", "reset_password"],
      required: true,
    },

    /** HMAC-SHA256 của OTP */
    codeHash: { type: String, required: true },

    /** Thời điểm OTP hết hạn (kiểm tra trong code, vì TTL index của MongoDB chỉ quét mỗi ~60s) */
    expiresAt: { type: Date, required: true },

    /** Số lần đã nhập (kể cả lần đúng) với mã hiện tại */
    attempts: { type: Number, default: 0 },

    /** Lần gửi gần nhất – dùng cho cooldown "gửi lại OTP" */
    lastSentAt: { type: Date, required: true },

    /** Số lần đã gửi trong cửa sổ hiện tại – dùng cho giới hạn gửi liên tục */
    sendCount: { type: Number, default: 1 },
    windowStartedAt: { type: Date, required: true },

    /** MongoDB tự xóa document khi tới thời điểm này (dọn rác) */
    purgeAt: { type: Date, required: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  },
);

otpSchema.index({ userId: 1, type: 1 }, { unique: true });
otpSchema.index({ purgeAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model("Otp", otpSchema);
