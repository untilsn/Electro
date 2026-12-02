import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, default: "" },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        // Người viết đã populate: trả gọn { id, name, avatar } (frontend so id để biết đánh giá của chính mình)
        if (ret.user && typeof ret.user === "object" && "name" in ret.user) {
          ret.user = { id: ret.user._id, name: ret.user.name, avatar: ret.user.avatar ?? null };
        }
        return ret;
      },
    },
  },
);

// Mỗi người chỉ đánh giá một sản phẩm một lần
reviewSchema.index({ product: 1, user: 1 }, { unique: true });
reviewSchema.index({ product: 1, createdAt: -1 });

export default mongoose.model("Review", reviewSchema);
