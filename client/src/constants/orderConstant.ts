import type { OrderDetail, OrderStatus, PaymentStatus } from "@/types/order";

export const ORDER_STATUSES: { value: OrderStatus; label: string; dotClassName: string }[] = [
  { value: "pending", label: "Chờ xác nhận", dotClassName: "bg-gray-400" },
  { value: "processing", label: "Đang xử lý", dotClassName: "bg-primary" },
  { value: "shipped", label: "Đang giao", dotClassName: "bg-primary-dark" },
  { value: "delivered", label: "Đã giao", dotClassName: "bg-success" },
  { value: "cancelled", label: "Đã hủy", dotClassName: "bg-danger" },
];

export const getOrderStatus = (status: OrderStatus) =>
  ORDER_STATUSES.find((item) => item.value === status) ?? ORDER_STATUSES[0];

/** Số đơn mỗi trang ở tab "Đơn hàng" */
export const ORDERS_PAGE_SIZE = 5;

/** Khách chỉ tự hủy được khi cửa hàng chưa xác nhận (khớp server: USER_CANCELLABLE_STATUSES) */
export const canCancelOrder = (status: OrderStatus) => status === "pending";

/** Các mốc trên timeline của một đơn bình thường (đơn hủy chỉ hiện những mốc đã đi qua + "Đã hủy") */
export const ORDER_TIMELINE: OrderStatus[] = ["pending", "processing", "shipped", "delivered"];

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: "Chưa thanh toán",
  paid: "Đã thanh toán",
};

export const CANCEL_REASONS = [
  "Muốn thay đổi địa chỉ / thông tin nhận hàng",
  "Muốn thay đổi sản phẩm hoặc số lượng",
  "Tìm được giá tốt hơn ở nơi khác",
  "Không còn nhu cầu mua nữa",
] as const;

export const OTHER_CANCEL_REASON = "Lý do khác";

/** Đơn chọn VNPay, chưa trả tiền và còn chờ xác nhận -> còn thanh toán được */
export const isAwaitingVnpayPayment = (order: OrderDetail) =>
  order.paymentMethod === "vnpay" && order.paymentStatus === "unpaid" && order.status === "pending";
