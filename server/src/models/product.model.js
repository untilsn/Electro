import mongoose from "mongoose";

export const MAX_IMAGES = 5;

/**
 * Product chỉ giữ thông tin CHUNG. Giá, giảm giá và tồn kho nằm hoàn toàn ở ProductVariant;
 * mọi sản phẩm có ít nhất 1 variant (sản phẩm không phân loại có 1 variant mặc định attributes = {}).
 */
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, lowercase: true },
    brand: { type: mongoose.Schema.Types.ObjectId, ref: "Brand", required: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    description: { type: String, trim: true, default: "" },

    // 1-5 ảnh; ảnh đầu tiên là ảnh đại diện
    images: {
      type: [String],
      validate: {
        validator: (list) => list.length >= 1 && list.length <= MAX_IMAGES,
        message: `Sản phẩm phải có từ 1 đến ${MAX_IMAGES} ảnh`,
      },
    },

    // Thông số kỹ thuật, key theo Category.attributes. Được validate ở specification.service.js
    specifications: { type: mongoose.Schema.Types.Mixed, default: {} },

    // ---- Tổng hợp từ các variant ĐANG BÁN (đồng bộ bởi syncProductAggregates trong variant.service.js)
    // null nghĩa là không còn variant nào đang bán -> sản phẩm không hiện ở client.
    minPrice: { type: Number, default: null }, // giá bán thấp nhất (sau giảm)
    maxPrice: { type: Number, default: null }, // giá bán cao nhất (sau giảm)
    listPrice: { type: Number, default: null }, // giá gốc của lựa chọn rẻ nhất (để gạch ngang)
    bestDiscountPercent: { type: Number, default: 0 }, // % giảm lớn nhất
    totalStock: { type: Number, default: 0 },

    // ---- Đánh giá (tính từ bảng Review)
    ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },

    isHot: { type: Boolean, default: false }, // sản phẩm nổi bật
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    minimize: false,
    toJSON: {
      virtuals: true,
      id: false,
      versionKey: false,
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        return ret;
      },
    },
  },
);

productSchema.virtual("thumbnail").get(function () {
  return this.images?.[0] ?? null;
});

export const PRODUCT_COLLATION = { locale: "vi", strength: 2 };

productSchema.index({ slug: 1 }, { unique: true });
productSchema.index({ name: 1 }, { unique: true, collation: PRODUCT_COLLATION });
productSchema.index({ isActive: 1, category: 1, minPrice: 1 });
productSchema.index({ brand: 1 });
productSchema.index({ isHot: 1, isActive: 1 });

export default mongoose.model("Product", productSchema);
