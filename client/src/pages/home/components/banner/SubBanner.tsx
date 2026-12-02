import { ArrowRight } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import type { SubBannerItem } from "@/constants/bannerConstant";
import { formatCurrency } from "@/utils/format";

const SubBanner = ({ tag, name, image, buttonText, url, saveAmount }: SubBannerItem) => (
  <Link
    to={url}
    className="group relative isolate flex min-h-32 flex-col justify-between gap-2 overflow-hidden border border-transparent p-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:p-5 lg:min-h-0"
  >
    <img
      src={image}
      alt=""
      loading="lazy"
      decoding="async"
      className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-500 group-hover:scale-105"
    />
    {/* Lớp phủ sáng bên trái giúp chữ tối luôn đọc được */}
    {/* <div
      aria-hidden="true"
      className="absolute inset-0 -z-10 bg-linear-to-r from-white/85 via-white/40 to-transparent"
    /> */}

    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-normal text-gray-500">{tag}</span>
      {saveAmount && (
        <Badge className="border-transparent bg-danger-hover text-white">
          Tiết kiệm {formatCurrency(saveAmount)}
        </Badge>
      )}
    </div>

    <h3 className="max-w-[70%] text-lg leading-snug font-bold text-gray-800">{name}</h3>

    {/* Gạch chân (cách chữ ~6px) chạy từ trái sang phải 0 → 100% khi hover */}
    <span className="relative inline-flex w-fit items-center gap-1.5 text-sm font-medium text-primary after:absolute after:-bottom-1.5 after:left-0 after:h-[1.5px] after:w-full after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 after:ease-out group-hover:after:scale-x-100">
      {buttonText}
      <ArrowRight
        className="size-4 transition-transform duration-300 group-hover:translate-x-1"
        aria-hidden="true"
      />
    </span>
  </Link>
);

export default SubBanner;
