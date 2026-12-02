import { ArrowRight } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import CountdownTimer from "@/components/common/CountdownTimer";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import type { DealOfTheDay } from "@/constants/dealConstant";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/utils/format";

interface DealOfTheDayCardProps {
  deal: DealOfTheDay;
  className?: string;
}

const DealOfTheDayCard = ({ deal, className }: DealOfTheDayCardProps) => {
  const { label, note, name, price, salePrice, image, buttonText, url, endsAt } = deal;

  return (
    <article
      className={cn("relative isolate flex min-h-[480px] overflow-hidden bg-white", className)}
    >
      {/* Ảnh bên phải + lớp phủ mờ dần về bên trái để chữ luôn dễ đọc */}
      <ImageWithFallback
        src={image}
        className="absolute inset-y-0 right-0 -z-20 h-full w-3/5 object-cover"
        iconClassName="size-40"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-r from-white via-white/90 to-white/10"
      />

      <div className="flex w-full max-w-md flex-col justify-between gap-8 p-6 sm:p-10 lg:p-12">
        <div>
          <p className="text-2xl font-medium text-danger sm:text-3xl">{label}</p>
          <p className="mt-1 font-extralight text-gray-500">{note}</p>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="max-w-xs text-xl leading-snug font-semibold text-gray-800 sm:text-2xl">
            {name}
          </h3>

          <p className="flex flex-wrap items-baseline gap-x-3">
            <span className="text-2xl font-semibold text-danger sm:text-3xl">
              {formatCurrency(salePrice)}
            </span>
            <span className="text-base text-gray-500 line-through">
              <span className="sr-only">Giá cũ </span>
              {formatCurrency(price)}
            </span>
          </p>

          {/* Gạch chân chạy từ trái sang phải khi hover (giống SubBanner) */}
          <Link
            to={url}
            className="group relative mt-1 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-primary outline-none after:absolute after:-bottom-1.5 after:left-0 after:h-0.5 after:w-full after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100 focus-visible:after:scale-x-100"
          >
            {buttonText}
            <ArrowRight
              className="size-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>

        <CountdownTimer endsAt={endsAt} />
      </div>
    </article>
  );
};

export default DealOfTheDayCard;
