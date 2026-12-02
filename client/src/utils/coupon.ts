import type { Coupon } from "@/types/coupon";

import { formatDate } from "./format";

/** Mã chưa đến ngày bắt đầu (chưa nhận / dùng được) */
export const isNotStarted = (coupon: Coupon, now = Date.now()) =>
  Boolean(coupon.startAt && new Date(coupon.startAt).getTime() > now);

/** "HSD 30/11/2026" | "Có hiệu lực từ 01/12/2026" (chưa bắt đầu) | "Không thời hạn" */
export const getExpiryText = (coupon: Coupon, now = Date.now()) => {
  if (isNotStarted(coupon, now)) return `Có hiệu lực từ ${formatDate(coupon.startAt!)}`;
  return coupon.endAt ? `HSD ${formatDate(coupon.endAt)}` : "Không thời hạn";
};
