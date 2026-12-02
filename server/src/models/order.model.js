import mongoose from "mongoose";

/** Phí vận chuyển đồng giá; miễn phí khi tiền hàng (sau giảm giá) đạt ngưỡng. Khớp client: constants/checkoutConstant.ts */
export const SHIPPING_FEE = 30_000;
export const FREE_SHIPPING_THRESHOLD = 500_000;

export const computeShippingFee = (amountAfterDiscount) =>
  amountAfterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

export const PAYMENT_METHODS = ["cod", "bank_transfer", "vnpay"];
export const PAYMENT_STATUSES = ["unpaid", "paid"];
export const ORDER_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];

/** Trạng thái được chuyển tiếp từ mỗi trạng thái (admin). Khách chỉ được hủy khi còn "pending". */
export const ORDER_TRANSITIONS = {
  pending: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};
export const USER_CANCELLABLE_STATUSES = ["pending"];

const placeSchema = new mongoose.Schema(
  {
    code: { type: String, required: true },
    name: { type: String, required: true },
  },
  { _id: false },
);

/** Ảnh chụp sản phẩm tại thời điểm mua: đổi giá / tên / xóa sản phẩm sau này không làm đổi đơn cũ */
const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    variant: { type: mongoose.Schema.Types.ObjectId, ref: "ProductVariant", required: true },
    name: { type: String, required: true },
    slug: { type: String, required: true },
    image: { type: String, default: null },
    sku: { type: String, required: true },
    attributes: { type: mongoose.Schema.Types.Mixed, default: {} },
    price: { type: Number, required: true, min: 0 }, // giá gốc
    salePrice: { type: Number, required: true, min: 0 }, // đơn giá thực tế
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false, minimize: false },
);

/** Mốc thời gian của từng trạng thái, dùng vẽ timeline đơn hàng */
const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    // Mã hiển thị cho khách, ví dụ "EL-2611301234"
    code: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },

    items: { type: [orderItemSchema], required: true },

    shippingAddress: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      addressLine: { type: String, required: true, trim: true },
      province: { type: placeSchema, required: true },
      ward: { type: placeSchema, required: true },
    },

    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: "unpaid" },
    status: { type: String, enum: ORDER_STATUSES, default: "pending" },
    statusHistory: { type: [statusHistorySchema], default: () => [{ status: "pending", at: new Date() }] },
    paidAt: { type: Date, default: null },
    // Mã giao dịch bên VNPay (vnp_TransactionNo), có khi thanh toán qua VNPay thành công
    vnpayTransactionNo: { type: String, default: null },
    cancelledAt: { type: Date, default: null },
    cancelledBy: { type: String, enum: ["user", "admin"], default: null },
    cancelReason: { type: String, trim: true, default: "" },
    note: { type: String, trim: true, default: "" },

    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, required: true, min: 0, default: 0 },
    shippingFee: { type: Number, required: true, min: 0, default: 0 },
    total: { type: Number, required: true, min: 0 },
    couponCode: { type: String, default: null },
  },
  {
    timestamps: true,
    minimize: false,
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

orderSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("Order", orderSchema);
