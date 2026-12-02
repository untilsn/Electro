import { ArrowRight } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import type { HeroSlide } from "@/constants/bannerConstant";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/utils/format";

/** Chiều cao banner: 400px (mobile/tablet) → 450px (desktop) */
export const HERO_HEIGHT = "h-[400px] lg:h-[450px]";

interface MainBannerProps extends HeroSlide {
  /** Slide đầu tiên: tải ảnh ưu tiên (tốt cho LCP) */
  priority?: boolean;
}

const MainBanner = ({
  label,
  name,
  description,
  price,
  salePrice,
  image,
  buttonText,
  url,
  priority = false,
}: MainBannerProps) => {
  return (
    <div className={cn("relative isolate overflow-hidden bg-gray-900", HERO_HEIGHT)}>
      <img
        src={image}
        alt=""
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className="absolute inset-0 -z-20 size-full object-cover"
      />
      {/* Lớp phủ gradient để chữ luôn dễ đọc bất kể ảnh nền */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-r from-gray-1000/85 via-gray-1000/50 to-transparent"
      />

      <div className="flex h-full max-w-xl flex-col justify-center gap-3 px-6 pt-6 pb-12 sm:px-12 lg:px-16">
        <p className="text-xl font-light text-primary sm:text-2xl">{label}</p>

        <h2 className="text-3xl leading-[1.15] font-bold text-white sm:text-4xl lg:text-[42px]">
          {name}
        </h2>

        <p className="hidden max-w-md text-base text-gray-400 sm:line-clamp-2 sm:text-sm">
          {description}
        </p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="text-3xl font-bold text-primary sm:text-4xl">{formatCurrency(salePrice)}</p>
          <p className="text-base text-gray-500 line-through">
            <span className="sr-only">Giá gốc </span>
            {formatCurrency(price)}
          </p>
          {/* {discount > 0 && (
            <Badge className="border-transparent bg-danger-hover px-2 py-0.5 text-[13px] font-semibold text-white">
              -{discount}%
            </Badge>
          )} */}
        </div>

        <Button asChild size="xl" className="group mt-1 w-fit font-semibold">
          <Link to={url}>
            {buttonText}
            <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default MainBanner;
