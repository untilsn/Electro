import mongoose from "mongoose";

/**
 * Một dòng = một sản phẩm yêu thích của một người dùng.
 * Mỗi dòng một document (thay vì mảng trong 1 document) để thêm/xóa nguyên tử,
 * không bị ghi đè khi 2 thiết bị thao tác cùng lúc, và unique index chặn thêm trùng.
 */
const wishlistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    // Thời điểm thêm (client có thể gửi lại thời điểm cũ khi "Hoàn tác" để giữ đúng vị trí)
    addedAt: { type: Date, default: Date.now },
  },
  { timestamps: false, versionKey: false },
);

// Mỗi người chỉ yêu thích một sản phẩm một lần
wishlistSchema.index({ user: 1, product: 1 }, { unique: true });
// Danh sách của một người, mới nhất trước
wishlistSchema.index({ user: 1, addedAt: -1 });
// Dọn dẹp khi xóa sản phẩm
wishlistSchema.index({ product: 1 });

export default mongoose.model("Wishlist", wishlistSchema);
