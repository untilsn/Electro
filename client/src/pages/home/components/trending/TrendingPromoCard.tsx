import { ArrowRight } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import ImageWithFallback from "@/components/common/ImageWithFallback";
import { Button } from "@/components/ui/button";
import { TRENDING_PROMO } from "@/constants/trendingConstant";
import { useHomeProducts } from "@/hooks/useHomeProducts";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/utils/format";

interface TrendingPromoCardProps {
  className?: string;
}

/** Chuyên gia khuyên dùng = sản phẩm được đánh giá cao nhất, lấy từ API */
const PICK_QUERY = { sort: "rating", limit: 1 } as const;

/**
 * Thẻ "Chuyên gia khuyên dùng": cả thẻ bấm được nhờ stretched link ở nút dưới cùng.
 * Chưa có sản phẩm (đang tải / lỗi / cửa hàng trống) thì chỉ hiện tiêu đề và nút tới cửa hàng.
 */
const TrendingPromoCard = ({ className }: TrendingPromoCardProps) => {
  const { title, image, buttonText, fallbackButtonText, fallbackUrl } = TRENDING_PROMO;
  const { data, isPending } = useHomeProducts(PICK_QUERY);
  const pick = data?.[0];

  const url = pick ? `/shop/${pick.slug}` : fallbackUrl;

  return (
    <article
      className={cn(
        "group relative isolate flex min-h-80 flex-col justify-between overflow-hidden bg-gray-900",
        className,
      )}
    >
      <ImageWithFallback
        src={image}
        className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        fallbackClassName="bg-gray-800 text-gray-600"
        iconClassName="size-24"
      />
      {/* Lớp phủ: tối ở trên (cho tiêu đề) và ở dưới (cho giá) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-b from-gray-1000/70 via-gray-1000/20 to-gray-1000/85"
      />

      <h3 className="p-6 text-2xl leading-tight font-semibold text-white">{title}</h3>

      <div>
        {pick ? (
          <div className="px-6 pb-5">
            <p className="text-sm font-light text-gray-300">{pick.category}</p>
            <p className="mt-1 line-clamp-2 text-lg font-medium text-white">{pick.name}</p>
            <p className="mt-1 text-lg font-semibold text-primary">
              {pick.priceFrom && <span className="mr-1 text-sm font-normal">Từ</span>}
              {formatCurrency(pick.salePrice ?? pick.price)}
            </p>
          </div>
        ) : (
          isPending && (
            <div aria-hidden="true" className="space-y-2 px-6 pb-5">
              <div className="h-3 w-1/3 animate-pulse bg-white/20" />
              <div className="h-5 w-4/5 animate-pulse bg-white/20" />
              <div className="h-5 w-1/2 animate-pulse bg-white/20" />
            </div>
          )
        )}

        <Button
          asChild
          size="xl"
          className="w-full justify-between px-6 font-medium after:absolute after:inset-0"
        >
          <Link to={url}>
            {pick ? buttonText : fallbackButtonText}
            <ArrowRight
              className="transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </Button>
      </div>
    </article>
  );
};

export default TrendingPromoCard;
