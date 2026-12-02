/** Chương trình phát mã; khớp với COUPON_CAMPAIGNS của server */
export type CouponCampaign = "welcome" | "shopping" | "big_order" | "flash_sale" | "appreciation";

/** Mã giảm giá theo phần trăm (thông tin công khai, không có usedCount / usageLimit) */
export interface Coupon {
  id: string;
  code: string;
  description: string;
  campaignType: CouponCampaign;
  /** Phần trăm giảm (1 - 100) */
  discountValue: number;
  /** Số tiền giảm tối đa (VND); null = không giới hạn */
  maxDiscount: number | null;
  /** Giá trị hàng tối thiểu để dùng mã (VND); 0 = mọi đơn */
  minOrderValue: number;
  startAt: string | null;
  /** null = không hết hạn */
  endAt: string | null;
  /** Số lượt dùng còn lại; null = không giới hạn */
  remaining: number | null;
}

/** available: dùng được | used: đã dùng | expired: hết hạn, hết lượt hoặc bị tắt (xem `reason`) */
export type UserCouponStatus = "available" | "used" | "expired";

export type CouponUnavailableReason = "disabled" | "expired" | "exhausted";

/** Một mã trong ví của người dùng (GET /api/coupons/me) */
export interface UserCoupon {
  id: string;
  status: UserCouponStatus;
  /** Chỉ có khi status = "expired" */
  reason: CouponUnavailableReason | null;
  /** auto: hệ thống tặng | collected: tự nhận ở trang Mã giảm giá */
  source: "auto" | "collected";
  receivedAt: string;
  usedAt: string | null;
  coupon: Coupon;
}
