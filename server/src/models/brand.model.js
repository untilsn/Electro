import mongoose from "mongoose";

const brandSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, lowercase: true },
    logo: { type: String, trim: true, default: null },
    description: { type: String, trim: true, default: "" },
    isActive: { type: Boolean, default: true },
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

// Collation: so khớp không phân biệt hoa/thường ("Apple" = "apple")
export const BRAND_COLLATION = { locale: "vi", strength: 2 };

brandSchema.index({ slug: 1 }, { unique: true });
brandSchema.index({ name: 1 }, { unique: true, collation: BRAND_COLLATION });
brandSchema.index({ isActive: 1, name: 1 });

export default mongoose.model("Brand", brandSchema);
