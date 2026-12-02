import { BankIcon, MoneyIcon, QrCodeIcon, type Icon } from "@phosphor-icons/react";

import type { PaymentMethod } from "@/types/order";

/** Phí vận chuyển đồng giá; miễn phí khi tiền hàng (sau giảm giá) đạt ngưỡng. Khớp server: models/order.model.js */
export const SHIPPING_FEE = 30_000;
export const FREE_SHIPPING_THRESHOLD = 500_000;

export const getShippingFee = (amountAfterDiscount: number) =>
  amountAfterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

export const NOTE_MAX_LENGTH = 300;

interface PaymentMethodOption {
  value: PaymentMethod;
  label: string;
  description: string;
  icon: Icon;
}

export const PAYMENT_METHOD_OPTIONS: PaymentMethodOption[] = [
  {
    value: "cod",
    label: "Thanh toán khi nhận hàng (COD)",
    description: "Trả tiền mặt cho nhân viên giao hàng khi nhận được sản phẩm.",
    icon: MoneyIcon,
  },
  {
    value: "bank_transfer",
    label: "Chuyển khoản ngân hàng",
    description: "Cửa hàng sẽ liên hệ gửi thông tin chuyển khoản để xác nhận đơn hàng.",
    icon: BankIcon,
  },
  {
    value: "vnpay",
    label: "Thanh toán online qua VNPay",
    description: "Quét mã QR hoặc dùng thẻ ATM / thẻ quốc tế ngay trên cổng thanh toán VNPay.",
    icon: QrCodeIcon,
  },
];

export const getPaymentMethodLabel = (method: PaymentMethod) =>
  PAYMENT_METHOD_OPTIONS.find((option) => option.value === method)?.label ?? method;
