import mongoose from "mongoose";
import "./user.model.js"; // đăng ký model User để populate `author`

export const BLOG_STATUSES = ["draft", "published"];

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, lowercase: true },
    excerpt: { type: String, trim: true, default: "" }, // mô tả ngắn ở trang danh sách
    content: { type: String, default: "" }, // HTML từ trình soạn thảo (đã làm sạch ở service)

    thumbnail: { type: String, trim: true, default: null },
    thumbnailPublicId: { type: String, trim: true, default: null }, // Cloudinary public_id

    tags: { type: [String], default: [] }, // chữ thường, không trùng

    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    status: { type: String, enum: BLOG_STATUSES, default: "draft" },
    isFeatured: { type: Boolean, default: false },
    publishedAt: { type: Date, default: null }, // null khi còn là bản nháp
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;

        // author đã populate -> chỉ trả { id, name, avatar }
        if (ret.author && typeof ret.author === "object" && ret.author._id) {
          ret.author = {
            id: ret.author._id,
            name: ret.author.name,
            avatar: ret.author.avatar ?? null,
          };
        }
        return ret;
      },
    },
  },
);

blogSchema.index({ slug: 1 }, { unique: true });
blogSchema.index({ status: 1, publishedAt: -1 });
blogSchema.index({ tags: 1, status: 1, publishedAt: -1 });
blogSchema.index({ isFeatured: 1, status: 1, publishedAt: -1 });

export default mongoose.model("Blog", blogSchema);
