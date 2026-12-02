import mongoose from "mongoose";
import {
  buildCombinationKey,
  computeSalePrice,
} from "../utils/product.util.js";

/**
 * Một phiên bản mua hàng của sản phẩm (màu sắc, dung lượng, RAM/SSD...). Mọi sản phẩm có >= 1 variant.
 * attributes: { "Màu sắc": "Bạc", "Dung lượng": "256GB" }
 * Sản phẩm không có phân loại: đúng 1 variant mặc định với attributes = {}.
 */
const productVariantSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    sku: { type: String, required: true, trim: true, uppercase: true },
    attributes: { type: mongoose.Schema.Types.Mixed, default: {} },
    combinationKey: { type: String, required: true }, // tự sinh, chống trùng tổ hợp

    price: { type: Number, required: true, min: 0 }, // giá gốc
    discountPercent: { type: Number, default: 0, min: 0, max: 90 },
    salePrice: { type: Number, required: true, min: 0 }, // giá sau giảm, tự tính

    stock: { type: Number, default: 0, min: 0 },
    image: { type: String, trim: true, default: null },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    minimize: false, // giữ attributes: {} của variant mặc định
    toJSON: {
      versionKey: false,
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.combinationKey;
        return ret;
      },
    },
  },
);

productVariantSchema.pre("validate", function () {
  if (this.attributes) this.combinationKey = buildCombinationKey(this.attributes);
  if (this.price != null) {
    this.salePrice = computeSalePrice(this.price, this.discountPercent);
  }
});

productVariantSchema.index({ sku: 1 }, { unique: true });
productVariantSchema.index({ product: 1, combinationKey: 1 }, { unique: true });
productVariantSchema.index({ product: 1, isActive: 1 });

export default mongoose.model("ProductVariant", productVariantSchema);
