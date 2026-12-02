import { useState } from "react";

import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { CANCEL_REASONS, OTHER_CANCEL_REASON } from "@/constants/orderConstant";
import { useCancelOrder } from "@/hooks/useOrders";
import type { OrderDetail } from "@/types/order";

const OTHER_MAX_LENGTH = 200;

/** Hủy đơn đang chờ xác nhận: chọn lý do rồi xác nhận (2 bước để tránh bấm nhầm) */
const CancelOrderPanel = ({ order }: { order: OrderDetail }) => {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>(CANCEL_REASONS[0]);
  const [other, setOther] = useState("");
  const { mutate, isPending } = useCancelOrder();

  if (!open) {
    return (
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="rounded-full px-6"
      >
        Hủy đơn hàng
      </Button>
    );
  }

  const isOther = reason === OTHER_CANCEL_REASON;
  const finalReason = isOther ? other.trim() : reason;

  return (
    <div
      role="group"
      aria-label="Hủy đơn hàng"
      className="space-y-4 border border-border bg-white p-5"
    >
      <div className="space-y-1">
        <h3 className="text-lg font-semibold text-gray-800">Hủy đơn hàng {order.code}?</h3>
        <p className="text-sm font-light text-gray-600">
          Sản phẩm sẽ được hoàn lại kho và mã giảm giá (nếu có) được trả về ví của bạn. Thao tác này
          không thể hoàn tác.
        </p>
      </div>

      <div className="space-y-3">
        <label htmlFor="cancel-reason" className="block text-sm font-medium text-gray-700">
          Lý do hủy
        </label>
        <NativeSelect
          id="cancel-reason"
          value={reason}
          disabled={isPending}
          onChange={(event) => setReason(event.target.value)}
        >
          {[...CANCEL_REASONS, OTHER_CANCEL_REASON].map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </NativeSelect>

        {isOther && (
          <Textarea
            aria-label="Lý do khác"
            placeholder="Cho cửa hàng biết lý do của bạn (không bắt buộc)"
            maxLength={OTHER_MAX_LENGTH}
            value={other}
            disabled={isPending}
            onChange={(event) => setOther(event.target.value)}
          />
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          disabled={isPending}
          onClick={() =>
            mutate({ id: order.id, reason: finalReason }, { onSuccess: () => setOpen(false) })
          }
          className="rounded-full bg-danger px-6 text-white hover:bg-danger-hover"
        >
          {isPending ? "Đang hủy…" : "Xác nhận hủy đơn"}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() => setOpen(false)}
          className="rounded-full px-6"
        >
          Giữ đơn hàng
        </Button>
      </div>
    </div>
  );
};

export default CancelOrderPanel;
