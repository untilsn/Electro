import type { AddressPlace } from "@/types/user";

export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";

/* =========================================================
   Đặt hàng (checkout) – khớp API /api/orders
   ========================================================= */

export type PaymentMethod = "cod" | "bank_transfer" | "vnpay";
export type PaymentStatus = "unpaid" | "paid";

export interface ShippingAddress {
  name: string;
  phone: string;
  /** Số nhà, tên đường */
  addressLine: string;
  province: AddressPlace;
  ward: AddressPlace;
}

/** POST /api/orders – server tự lấy sản phẩm, giá và mã giảm giá từ giỏ hàng của người dùng */
export interface PlaceOrderPayload {
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  note: string;
  /** Số tiền khách đã nhìn thấy; lệch với giá hiện tại thì server từ chối (CART_CHANGED) */
  expectedTotal: number;
}

/** Dòng hàng chụp tại thời điểm mua */
export interface OrderDetailItem {
  product: string;
  variant: string;
  name: string;
  slug: string;
  image: string | null;
  sku: string;
  attributes: Record<string, string>;
  price: number;
  salePrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderDetail {
  id: string;
  code: string;
  /** ISO date */
  createdAt: string;
  status: OrderStatus;
  items: OrderDetailItem[];
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  note: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  couponCode: string | null;
  /** Mốc thời gian từng trạng thái (cũ -> mới), dùng vẽ timeline */
  statusHistory: OrderStatusEntry[];
  paidAt: string | null;
  cancelledAt: string | null;
  cancelledBy: "user" | "admin" | null;
  cancelReason: string;
}

export interface OrderStatusEntry {
  status: OrderStatus;
  /** ISO date */
  at: string;
}

/** Số đơn theo từng trạng thái (kèm `all`) để hiện trên các tab lọc */
export type OrderStatusSummary = Record<OrderStatus | "all", number>;

export interface OrderListParams {
  page: number;
  limit: number;
  status?: OrderStatus;
}

export interface OrderListResult {
  items: OrderDetail[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
  summary: OrderStatusSummary;
}
