import {
  GiftIcon,
  HandWavingIcon,
  LightningIcon,
  PackageIcon,
  ShoppingBagIcon,
  type Icon,
} from "@phosphor-icons/react";

import type { CouponCampaign, CouponUnavailableReason } from "@/types/coupon";

export const CAMPAIGNS: Record<CouponCampaign, { label: string; icon: Icon }> = {
  welcome: { label: "Chào mừng", icon: HandWavingIcon },
  shopping: { label: "Mua sắm", icon: ShoppingBagIcon },
  big_order: { label: "Đơn hàng lớn", icon: PackageIcon },
  flash_sale: { label: "Flash sale", icon: LightningIcon },
  appreciation: { label: "Tri ân", icon: GiftIcon },
};

/** Các chương trình người dùng tự nhận ở trang công khai (khớp COLLECTABLE_CAMPAIGNS của server) */
export const COLLECTABLE_CAMPAIGNS = ["shopping", "big_order", "flash_sale"] as const;

export const UNAVAILABLE_LABELS: Record<CouponUnavailableReason, string> = {
  disabled: "Ngừng áp dụng",
  expired: "Hết hạn",
  exhausted: "Hết lượt",
};
