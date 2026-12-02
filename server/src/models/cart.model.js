import mongoose from "mongoose";

/** Số lượng tối đa của một phân loại trong giỏ (khớp MAX_QUANTITY ở client: utils/variants.ts) */
export const MAX_ITEM_QUANTITY = 10;
/** Số dòng (phân loại khác nhau) tối đa trong một giỏ */
export const MAX_CART_LINES = 30;

/**
 * Giỏ chỉ lưu "ai mua phân loại nào, bao nhiêu cái". Giá, tồn kho, tên, ảnh luôn lấy mới nhất
 * từ ProductVariant/Product khi đọc giỏ -> admin đổi giá hay hết hàng là giỏ cập nhật theo.
 */
const cartItemSchema = new mongoose.Schema(
  {
    variant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProductVariant",
      required: true,
    },
    quantity: { type: Number, required: true, min: 1, max: MAX_ITEM_QUANTITY },
  },
  { _id: false },
);

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: { type: [cartItemSchema], default: [] },
    // Mã đang áp dụng; được kiểm tra lại mỗi lần đọc giỏ (hết hạn, không đủ điều kiện... thì tự gỡ)
    couponCode: { type: String, default: null },
  },
  { timestamps: true },
);

// Mỗi người dùng đúng một giỏ
cartSchema.index({ user: 1 }, { unique: true });

export default mongoose.model("Cart", cartSchema);
