import type { StatusFilter } from "@/constants/tableConstant";
import { COUPON_CAMPAIGNS, type Coupon, type CouponCampaign } from "@/types/coupon";

type BadgeTone = "primary" | "secondary" | "success" | "warning" | "danger" | "muted";

/** Chương trình phát mã: nhãn, cách khách nhận mã và màu huy hiệu */
export const CAMPAIGN_META: Record<
  CouponCampaign,
  { label: string; hint: string; collectable: boolean; tone: BadgeTone }
> = {
  welcome: {
    label: "Chào mừng",
    hint: "Hệ thống tự tặng khi khách đăng ký và xác minh tài khoản.",
    collectable: false,
    tone: "success",
  },
  appreciation: {
    label: "Tri ân",
    hint: "Hệ thống tự tặng sau đơn hàng thành công đầu tiên của khách.",
    collectable: false,
    tone: "secondary",
  },
  shopping: {
    label: "Mua sắm",
    hint: "Khách tự bấm “Nhận mã” ở trang Mã giảm giá của cửa hàng.",
    collectable: true,
    tone: "primary",
  },
  big_order: {
    label: "Đơn lớn",
    hint: "Khách tự nhận ở trang Mã giảm giá, dành cho đơn hàng giá trị cao.",
    collectable: true,
    tone: "warning",
  },
  flash_sale: {
    label: "Flash sale",
    hint: "Khách tự nhận ở trang Mã giảm giá trong khung giờ khuyến mãi.",
    collectable: true,
    tone: "danger",
  },
};

export const CAMPAIGN_OPTIONS = COUPON_CAMPAIGNS.map((value) => ({
  value,
  label: CAMPAIGN_META[value].label,
}));

/** Tab lọc theo bật / tắt của mã (cùng giá trị `StatusFilter` với các trang khác) */
export const COUPON_STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "active", label: "Đang bật" },
  { value: "inactive", label: "Đã tắt" },
];

export type CouponState = "running" | "upcoming" | "expired" | "exhausted" | "disabled";

export const COUPON_STATE_META: Record<CouponState, { label: string; tone: BadgeTone }> = {
  running: { label: "Đang chạy", tone: "success" },
  upcoming: { label: "Chưa bắt đầu", tone: "primary" },
  expired: { label: "Hết hạn", tone: "muted" },
  exhausted: { label: "Hết lượt", tone: "warning" },
  disabled: { label: "Đã tắt", tone: "muted" },
};

/** Trạng thái thực tế của mã (cùng thứ tự ưu tiên với server: tắt > hết hạn > hết lượt > chưa bắt đầu) */
export const getCouponState = (
  coupon: Pick<Coupon, "isActive" | "startAt" | "endAt" | "usageLimit" | "usedCount">,
  now = new Date(),
): CouponState => {
  if (!coupon.isActive) return "disabled";
  if (coupon.endAt && new Date(coupon.endAt) < now) return "expired";
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) return "exhausted";
  if (coupon.startAt && new Date(coupon.startAt) > now) return "upcoming";
  return "running";
};
