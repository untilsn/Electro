import { CheckCircleIcon } from "@phosphor-icons/react";

import CouponTicket from "@/components/coupon/CouponTicket";
import { Button } from "@/components/ui/button";
import type { Coupon } from "@/types/coupon";
import { isNotStarted } from "@/utils/coupon";

interface PublicCouponCardProps {
  coupon: Coupon;
  collected: boolean;
  pending: boolean;
  onCollect: (coupon: Coupon) => void;
}

/** Một mã ở trang công khai: nút hành động đổi theo trạng thái (nhận được / đã nhận / hết lượt / chưa bắt đầu) */
const PublicCouponCard = ({ coupon, collected, pending, onCollect }: PublicCouponCardProps) => {
  const exhausted = coupon.remaining === 0;

  let action;
  if (collected) {
    action = (
      <span className="inline-flex items-center gap-1 text-sm font-semibold text-gray-700">
        <CheckCircleIcon className="size-5 text-success-hover" weight="fill" aria-hidden="true" />
        Đã nhận
      </span>
    );
  } else if (exhausted) {
    action = <span className="text-sm font-semibold text-gray-500">Hết lượt</span>;
  } else if (isNotStarted(coupon)) {
    action = (
      <Button size="sm" disabled className="rounded-full px-5">
        Sắp diễn ra
      </Button>
    );
  } else {
    action = (
      <Button
        size="sm"
        disabled={pending}
        onClick={() => onCollect(coupon)}
        className="rounded-full px-5"
      >
        {pending ? "Đang nhận..." : "Nhận mã"}
      </Button>
    );
  }

  return <CouponTicket coupon={coupon} action={action} muted={exhausted && !collected} />;
};

export default PublicCouponCard;
