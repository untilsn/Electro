import { QrCodeIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { isAwaitingVnpayPayment } from "@/constants/orderConstant";
import { usePayWithVnpay } from "@/hooks/useOrders";
import type { OrderDetail } from "@/types/order";

interface PayVnpayButtonProps {
  order: OrderDetail;
}

/** Nút thanh toán (lại) bằng VNPay; tự ẩn khi đơn không cần thanh toán */
export default function PayVnpayButton({ order }: PayVnpayButtonProps) {
  const { mutate, isPending, isSuccess } = usePayWithVnpay();

  if (!isAwaitingVnpayPayment(order)) return null;

  return (
    <Button
      type="button"
      disabled={isPending || isSuccess}
      onClick={() => mutate(order.id)}
      className="rounded-full px-6"
    >
      <QrCodeIcon aria-hidden="true" />
      {isPending || isSuccess ? "Đang chuyển tới VNPay…" : "Thanh toán qua VNPay"}
    </Button>
  );
}
