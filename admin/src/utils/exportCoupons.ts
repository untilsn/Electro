import { CAMPAIGN_META, COUPON_STATE_META, getCouponState } from "@/constants/couponConstant";
import type { Coupon } from "@/types/coupon";
import {
  exportFilename,
  exportTable,
  type ExportCell,
  type ExportFormat,
} from "@/utils/exportData";
import { formatDateTime } from "@/utils/format";

const HEADERS = [
  "STT",
  "Mã giảm giá",
  "Mô tả",
  "Chương trình",
  "Giảm (%)",
  "Giảm tối đa (₫)",
  "Đơn tối thiểu (₫)",
  "Đã dùng",
  "Giới hạn lượt",
  "Bắt đầu",
  "Kết thúc",
  "Công khai",
  "Trạng thái",
  "Ngày tạo",
];

const toRow = (coupon: Coupon, index: number): ExportCell[] => [
  index + 1,
  coupon.code,
  coupon.description ?? "",
  CAMPAIGN_META[coupon.campaignType].label,
  coupon.discountValue,
  coupon.maxDiscount ?? "Không giới hạn",
  coupon.minOrderValue,
  coupon.usedCount,
  coupon.usageLimit ?? "Không giới hạn",
  coupon.startAt ? formatDateTime(coupon.startAt) : "Có hiệu lực ngay",
  coupon.endAt ? formatDateTime(coupon.endAt) : "Không hết hạn",
  coupon.isPublic,
  COUPON_STATE_META[getCouponState(coupon)].label,
  formatDateTime(coupon.createdAt),
];

export const exportCoupons = (coupons: Coupon[], format: ExportFormat, scope: string) =>
  exportTable({
    filename: exportFilename("ma-giam-gia", scope),
    format,
    sheetName: "Mã giảm giá",
    headers: HEADERS,
    rows: coupons.map(toRow),
    json: coupons,
  });
