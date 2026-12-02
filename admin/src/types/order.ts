import type { Pagination, SortOrder } from "@/types/common";

export const ORDER_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type PaymentMethod = "cod" | "bank_transfer" | "vnpay";
export type PaymentStatus = "unpaid" | "paid";

export interface OrderPlace {
  code: string;
  name: string;
}

export interface OrderShippingAddress {
  name: string;
  phone: string;
  addressLine: string;
  province: OrderPlace;
  ward: OrderPlace;
}

/** Dòng hàng chụp tại thời điểm khách mua */
export interface OrderItem {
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

/** Tài khoản đặt đơn (server populate name / email / phone) */
export interface OrderCustomer {
  _id: string;
  name: string;
  email: string;
  phone?: string;
}

export interface OrderStatusEntry {
  status: OrderStatus;
  at: string;
}

export interface Order {
  id: string;
  code: string;
  /** null nếu tài khoản khách đã bị xóa */
  user: OrderCustomer | null;
  items: OrderItem[];
  shippingAddress: OrderShippingAddress;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  statusHistory: OrderStatusEntry[];
  note: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  couponCode: string | null;
  paidAt: string | null;
  cancelledAt: string | null;
  cancelledBy: "user" | "admin" | null;
  cancelReason: string;
  createdAt: string;
  updatedAt: string;
}

/** Số đơn theo từng trạng thái (kèm `all`), theo từ khóa tìm kiếm hiện tại */
export type OrderStatusSummary = Record<OrderStatus | "all", number>;

export type OrderSortBy = "createdAt" | "total";

export interface OrderListParams {
  page: number;
  limit: number;
  search?: string;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  sortBy: OrderSortBy;
  sortOrder: SortOrder;
}

export interface OrderListResult {
  items: Order[];
  pagination: Pagination;
  summary: OrderStatusSummary;
}
