import type { ReactNode } from "react";
import { CheckIcon, CopyIcon, TicketIcon } from "@phosphor-icons/react";

import { CAMPAIGNS } from "@/constants/couponConstant";
import { cn } from "@/lib/utils";
import type { Coupon } from "@/types/coupon";
import { getExpiryText } from "@/utils/coupon";
import { formatCurrency } from "@/utils/format";

interface CouponTicketProps {
  coupon: Coupon;
  /** Nút / nhãn trạng thái ở góc phải nửa dưới của vé */
  action: ReactNode;
  /**
   * light: vé trắng, dùng trên nền tối (trang công khai)
   * tint : vé vàng nhạt, dùng trên nền trắng (ví mã trong tài khoản)
   */
  tone?: "light" | "tint";
  /** Mã đã dùng / hết hạn: vé chuyển xám */
  muted?: boolean;
  /** Có truyền vào thì bấm vào ô mã sẽ gọi hàm này (vd: sao chép mã) */
  onCodeClick?: () => void;
  codeCopied?: boolean;
  className?: string;
}

/**
 * Vé mã giảm giá: nửa trên (mức giảm, mã, điều kiện) + nửa dưới (hạn dùng, hành động),
 * ngăn cách bằng đường đứt nét có hai khía tròn ở hai mép.
 */
const CouponTicket = ({
  coupon,
  action,
  tone = "light",
  muted = false,
  onCodeClick,
  codeCopied = false,
  className,
}: CouponTicketProps) => {
  const { label: campaignLabel, icon: CampaignIcon } = CAMPAIGNS[coupon.campaignType];
  const fill = tone === "light" ? "bg-white" : "bg-primary-light";

  const codeClassName = cn(
    "flex items-center justify-center gap-2 rounded-full border-2 border-dashed px-6 py-2 text-xl font-extrabold tracking-wide",
    muted
      ? "border-gray-400 bg-gray-200 text-gray-600"
      : "border-gray-400 bg-gray-200 text-primary-dark",
  );

  return (
    // drop-shadow ở lớp ngoài: chạy sau mask nên đổ bóng đúng theo viền có khía.
    // Chỉ dùng cho vé trên nền sáng; trên nền tối bóng làm khía trông như chấm đen.
    <article
      aria-label={`Mã giảm giá ${coupon.code}`}
      className={cn(
        "flex flex-col",
        tone === "tint" && "drop-shadow-sm",
        muted && "grayscale",
        className,
      )}
    >
      <div className={cn("flex flex-1 flex-col items-center px-5 pt-5 pb-5 ticket-top", fill)}>
        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-gray-500 uppercase">
          <CampaignIcon className="size-4" aria-hidden="true" />
          {campaignLabel}
        </p>

        <p className="mt-2 text-3xl font-extrabold text-gray-800 sm:text-4xl">
          GIẢM{" "}
          <span className={muted ? "text-gray-600" : "text-primary-dark"}>
            {coupon.discountValue}%
          </span>
        </p>

        <div className="relative mt-6 w-full max-w-64">
          <span className="absolute top-0 left-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
            <TicketIcon className="size-3.5" aria-hidden="true" />
            MÃ
          </span>

          {onCodeClick ? (
            <button
              type="button"
              onClick={onCodeClick}
              title="Sao chép mã"
              aria-label={`Sao chép mã ${coupon.code}`}
              className={cn(
                codeClassName,
                "w-full cursor-pointer transition-colors outline-none hover:bg-gray-300 focus-visible:ring-[3px] focus-visible:ring-ring/50",
              )}
            >
              {coupon.code}
              {codeCopied ? (
                <CheckIcon className="size-4 shrink-0 text-success-hover" aria-hidden="true" />
              ) : (
                <CopyIcon className="size-4 shrink-0 text-gray-500" aria-hidden="true" />
              )}
            </button>
          ) : (
            <p className={codeClassName}>{coupon.code}</p>
          )}
        </div>

        <div className="mt-4 space-y-0.5 text-center text-sm text-gray-700">
          {coupon.minOrderValue > 0 ? (
            <p>
              Đơn tối thiểu{" "}
              <strong className="font-bold text-gray-800">
                {formatCurrency(coupon.minOrderValue)}
              </strong>
            </p>
          ) : (
            <p>Áp dụng cho mọi đơn hàng</p>
          )}
          {coupon.maxDiscount !== null && (
            <p>
              Giảm tối đa{" "}
              <strong className="font-bold text-gray-800">
                {formatCurrency(coupon.maxDiscount)}
              </strong>
            </p>
          )}
        </div>

        {coupon.description && (
          <p className="mt-3 line-clamp-2 text-center text-xs font-light text-gray-500">
            {coupon.description}
          </p>
        )}
      </div>

      <div
        className={cn(
          "flex items-center justify-between gap-3 border-t-2 border-dashed border-gray-300 px-5 py-3 ticket-bottom",
          fill,
        )}
      >
        <div className="min-w-0 text-xs text-gray-600">
          <p className="font-medium">{getExpiryText(coupon)}</p>
          {coupon.remaining !== null && (
            <p className="font-light text-gray-500">Còn {coupon.remaining} lượt</p>
          )}
        </div>

        <div className="shrink-0">{action}</div>
      </div>
    </article>
  );
};

export default CouponTicket;
