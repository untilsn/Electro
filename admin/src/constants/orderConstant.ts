import type { OrderStatus, PaymentMethod, PaymentStatus } from "@/types/order";

type BadgeTone = "primary" | "secondary" | "success" | "warning" | "danger" | "muted";

export const ORDER_STATUS_META: Record<OrderStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: "Chờ xác nhận", tone: "warning" },
  processing: { label: "Đang xử lý", tone: "primary" },
  shipped: { label: "Đang giao", tone: "secondary" },
  delivered: { label: "Đã giao", tone: "success" },
  cancelled: { label: "Đã hủy", tone: "danger" },
};

/** Trạng thái được chuyển tiếp từ mỗi trạng thái. Khớp server: models/order.model.js (ORDER_TRANSITIONS) */
export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

/** Tên hành động trên nút khi chuyển sang trạng thái đó */
export const ORDER_ACTION_LABELS: Record<OrderStatus, string> = {
  pending: "Chờ xác nhận",
  processing: "Xác nhận đơn",
  shipped: "Bắt đầu giao hàng",
  delivered: "Đã giao thành công",
  cancelled: "Hủy đơn",
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cod: "Thanh toán khi nhận hàng (COD)",
  bank_transfer: "Chuyển khoản ngân hàng",
  vnpay: "Thanh toán online qua VNPay",
};

export const PAYMENT_METHOD_SHORT_LABELS: Record<PaymentMethod, string> = {
  cod: "COD",
  bank_transfer: "Chuyển khoản",
  vnpay: "VNPay",
};

export const PAYMENT_STATUS_META: Record<PaymentStatus, { label: string; tone: BadgeTone }> = {
  unpaid: { label: "Chưa thanh toán", tone: "muted" },
  paid: { label: "Đã thanh toán", tone: "success" },
};

/** Tab lọc: "Tất cả" + 5 trạng thái. Giá trị tab chính là tham số `status` trên URL / API */
export type OrderStatusFilter = "all" | OrderStatus;

export const ORDER_STATUS_FILTERS: { value: OrderStatusFilter; label: string }[] = [
  { value: "all", label: "Tất cả" },
  ...(Object.keys(ORDER_STATUS_META) as OrderStatus[]).map((value) => ({
    value,
    label: ORDER_STATUS_META[value].label,
  })),
];

export const parseOrderStatusFilter = (value: string | null): OrderStatusFilter =>
  ORDER_STATUS_FILTERS.some((filter) => filter.value === value)
    ? (value as OrderStatusFilter)
    : "all";

export const ORDER_PAYMENT_FILTER_OPTIONS = [
  { value: "all", label: "Mọi thanh toán" },
  { value: "unpaid", label: "Chưa thanh toán" },
  { value: "paid", label: "Đã thanh toán" },
];

export const ORDER_SORT_KEYS = new Set<string>(["createdAt", "total"]);

export const ORDER_SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "createdAt:desc", label: "Mới đặt nhất" },
  { value: "createdAt:asc", label: "Đặt lâu nhất" },
  { value: "total:desc", label: "Giá trị cao → thấp" },
  { value: "total:asc", label: "Giá trị thấp → cao" },
];
