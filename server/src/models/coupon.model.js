import mongoose from "mongoose";

/**
 * Chương trình phát mã và cách người dùng nhận:
 *  - welcome      : tự động nhận sau khi đăng ký (xác minh) tài khoản
 *  - appreciation : tự động nhận sau đơn hàng thành công đầu tiên
 *  - shopping / big_order / flash_sale : người dùng tự bấm "Nhận mã" ở trang công khai
 */
export const COUPON_CAMPAIGNS = [
  "welcome",
  "shopping",
  "big_order",
  "flash_sale",
  "appreciation",
];
export const AUTO_CAMPAIGNS = ["welcome", "appreciation"];
export const COLLECTABLE_CAMPAIGNS = ["shopping", "big_order", "flash_sale"];

/**
 * Mã giảm giá theo phần trăm, áp dụng cho giá trị hàng trong giỏ (chưa gồm phí vận chuyển).
 * Mỗi người chỉ được nhận và dùng một mã đúng 1 lần (xem UserCoupon).
 */
const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, trim: true, uppercase: true }, // vd WELCOME10
    description: { type: String, trim: true, default: "" },
    campaignType: { type: String, enum: COUPON_CAMPAIGNS, required: true },

    // Phần trăm giảm: số nguyên 1 - 100
    discountValue: { type: Number, required: true, min: 1, max: 100 },
    maxDiscount: { type: Number, default: null, min: 1 }, // số tiền giảm tối đa (VND); null = không giới hạn
    minOrderValue: { type: Number, default: 0, min: 0 }, // giá trị hàng tối thiểu để dùng mã

    usageLimit: { type: Number, default: null, min: 1 }, // tổng lượt dùng tối đa; null = không giới hạn
    usedCount: { type: Number, default: 0, min: 0 }, // tổng lượt đã dùng thành công (xem redeemCoupon)

    startAt: { type: Date, default: null }, // null = có hiệu lực ngay
    endAt: { type: Date, default: null }, // null = không hết hạn

    isPublic: { type: Boolean, default: true }, // true: hiện ở trang công khai và cho phép nhận
    isActive: { type: Boolean, default: true }, // admin bật/tắt
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        return ret;
      },
    },
  },
);

couponSchema.index({ code: 1 }, { unique: true });
couponSchema.index({ campaignType: 1, isActive: 1, isPublic: 1 });

export default mongoose.model("Coupon", couponSchema);
