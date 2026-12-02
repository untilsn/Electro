import {
  ORDER_STATUS_META,
  PAYMENT_METHOD_SHORT_LABELS,
  PAYMENT_STATUS_META,
} from "@/constants/orderConstant";
import type { Order } from "@/types/order";
import {
  exportFilename,
  exportTable,
  type ExportCell,
  type ExportFormat,
} from "@/utils/exportData";
import { formatDateTime } from "@/utils/format";

const HEADERS = [
  "STT",
  "Mã đơn",
  "Ngày đặt",
  "Khách hàng",
  "Số điện thoại",
  "Địa chỉ giao hàng",
  "Số sản phẩm",
  "Tạm tính",
  "Giảm giá",
  "Phí vận chuyển",
  "Tổng cộng",
  "Mã giảm giá",
  "Thanh toán",
  "Trạng thái thanh toán",
  "Trạng thái đơn",
  "Ghi chú",
];

const toRow = (order: Order, index: number): ExportCell[] => {
  const { shippingAddress: address } = order;

  return [
    index + 1,
    order.code,
    formatDateTime(order.createdAt),
    address.name,
    address.phone,
    `${address.addressLine}, ${address.ward.name}, ${address.province.name}`,
    order.items.reduce((sum, item) => sum + item.quantity, 0),
    order.subtotal,
    order.discount,
    order.shippingFee,
    order.total,
    order.couponCode ?? "",
    PAYMENT_METHOD_SHORT_LABELS[order.paymentMethod],
    PAYMENT_STATUS_META[order.paymentStatus].label,
    ORDER_STATUS_META[order.status].label,
    order.note,
  ];
};

export const exportOrders = (orders: Order[], format: ExportFormat, scope: string) =>
  exportTable({
    filename: exportFilename("don-hang", scope),
    format,
    sheetName: "Đơn hàng",
    headers: HEADERS,
    rows: orders.map(toRow),
    json: orders,
  });
