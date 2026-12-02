import mongoose from "mongoose";

export const ATTRIBUTE_TYPES = ["text", "number", "select", "boolean"];

/**
 * Khai báo THÔNG SỐ KỸ THUẬT của danh mục (dùng để dựng form admin + bộ lọc).
 * Không chứa lựa chọn mua hàng như màu sắc/dung lượng - những thứ đó thuộc ProductVariant.
 */
const attributeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true }, // "RAM"
    key: { type: String, required: true, trim: true }, // "ram" (khóa lưu trong product.specifications)
    type: { type: String, enum: ATTRIBUTE_TYPES, required: true },
    options: { type: [String], default: undefined }, // chỉ với type = select
    unit: { type: String, trim: true, default: undefined }, // chỉ với type = number, vd "mAh"
    // Chỉ với type = number: các khoảng để lọc dạng ô tích. min <= giá trị < max (thiếu min = "dưới max", thiếu max = "trên min")
    ranges: {
      type: [
        new mongoose.Schema(
          {
            label: { type: String, trim: true, default: undefined }, // bỏ trống thì tự tạo: "4.000–5.000 mAh"
            min: { type: Number, default: undefined },
            max: { type: Number, default: undefined },
          },
          { _id: false },
        ),
      ],
      default: undefined,
    },
    required: { type: Boolean, default: false },
    filterable: { type: Boolean, default: false },
  },
  {
    _id: false,
    toJSON: { virtuals: true, id: false, versionKey: false },
  },
);

/**
 * Kiểu bộ lọc ở frontend, suy ra từ `type` (chỉ có khi filterable = true):
 *  - number  -> "range"    : lọc khoảng min/max
 *  - select  -> "multiple" : chọn nhiều giá trị (so khớp $in)
 *  - boolean -> "boolean"  : có / không
 *  - text    -> "values"   : liệt kê giá trị đang có ở các sản phẩm rồi chọn nhiều
 */
const FILTER_TYPES = {
  number: "range",
  select: "multiple",
  boolean: "boolean",
  text: "values",
};

attributeSchema.virtual("filterType").get(function () {
  return this.filterable ? FILTER_TYPES[this.type] : undefined;
});

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, lowercase: true },
    description: { type: String, trim: true, default: "" },
    image: { type: String, trim: true, default: null },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 }, // số nhỏ hiển thị trước
    attributes: {
      type: [attributeSchema],
      default: [],
      validate: {
        validator: (list) =>
          new Set(list.map((attr) => attr.key)).size === list.length,
        message: "Khóa (key) của các thuộc tính không được trùng nhau",
      },
    },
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

// Collation: so khớp không phân biệt hoa/thường ("Laptop" = "laptop")
export const CATEGORY_COLLATION = { locale: "vi", strength: 2 };

categorySchema.index({ slug: 1 }, { unique: true });
categorySchema.index(
  { name: 1 },
  { unique: true, collation: CATEGORY_COLLATION },
);
categorySchema.index({ isActive: 1, order: 1 });

export default mongoose.model("Category", categorySchema);
