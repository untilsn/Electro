import type { Pagination, SortOrder } from "@/types/common";

export const COUPON_CAMPAIGNS = [
  "welcome",
  "shopping",
  "big_order",
  "flash_sale",
  "appreciation",
] as const;
export type CouponCampaign = (typeof COUPON_CAMPAIGNS)[number];

export interface Coupon {
  id: string;
  code: string;
  description: string;
  campaignType: CouponCampaign;
  /** Phần trăm giảm: số nguyên 1 - 100 */
  discountValue: number;
  /** Số tiền giảm tối đa (VND); null = không giới hạn */
  maxDiscount: number | null;
  minOrderValue: number;
  /** Tổng lượt dùng tối đa; null = không giới hạn */
  usageLimit: number | null;
  usedCount: number;
  startAt: string | null;
  endAt: string | null;
  isPublic: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CouponSummary {
  total: number;
  active: number;
  inactive: number;
}

export type CouponSortBy =
  | "createdAt"
  | "code"
  | "campaignType"
  | "discountValue"
  | "minOrderValue"
  | "usedCount"
  | "isActive";

export interface CouponListParams {
  page: number;
  limit: number;
  search?: string;
  isActive?: boolean;
  campaignType?: CouponCampaign;
  sortBy: CouponSortBy;
  sortOrder: SortOrder;
}

export interface CouponListResult {
  items: Coupon[];
  pagination: Pagination;
  summary: CouponSummary;
}

/** Body của POST / PUT /admin/coupons */
export interface CouponPayload {
  code: string;
  description: string;
  campaignType: CouponCampaign;
  discountValue: number;
  maxDiscount: number | null;
  minOrderValue: number;
  usageLimit: number | null;
  startAt: string | null;
  endAt: string | null;
  isPublic: boolean;
  isActive: boolean;
}
