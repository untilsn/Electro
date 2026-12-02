import mongoose from "mongoose";

export const USER_COUPON_SOURCES = ["auto", "collected"];
export const USER_COUPON_STATUSES = ["available", "used"];

/**
 * "Ví mã" của người dùng: mỗi dòng = một mã người dùng đang sở hữu.
 * Chỉ lưu available | used; trạng thái "hết hạn" được tính từ Coupon (endAt, isActive, usageLimit)
 * nên không bao giờ bị lệch khi admin sửa mã. Ngày nhận = createdAt.
 */
const userCouponSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    coupon: { type: mongoose.Schema.Types.ObjectId, ref: "Coupon", required: true },

    source: { type: String, enum: USER_COUPON_SOURCES, required: true }, // auto: hệ thống tặng | collected: tự nhận
    status: { type: String, enum: USER_COUPON_STATUSES, default: "available" },

    usedAt: { type: Date, default: null },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", default: null }, // đơn đã dùng mã (khi có Order)
  },
  { timestamps: true },
);

// Một người chỉ sở hữu một mã đúng một lần -> chặn nhận trùng kể cả khi bấm nhanh / nhiều tab
userCouponSchema.index({ user: 1, coupon: 1 }, { unique: true });
userCouponSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("UserCoupon", userCouponSchema);
