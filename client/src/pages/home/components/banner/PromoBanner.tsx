import { ArrowRight, Clock } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { PROMO_BANNER } from "@/constants/bannerConstant";
import { IMAGES } from "@/constants/images";

const PromoBanner = () => (
  <section aria-label="Chương trình ưu đãi" className="container pt-14 lg:pt-20">
    <div className="relative isolate overflow-hidden p-5 sm:p-10 lg:p-6">
      <img
        src={IMAGES.banners.promo}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 -z-20 size-full object-cover"
      />

      <div className="flex flex-col items-center justify-between gap-6 bg-white p-6 shadow-card md:flex-row lg:gap-8 lg:p-8">
        <div className="text-center md:text-right">
          <h3 className="text-2xl font-bold text-primary lg:text-3xl">{PROMO_BANNER.title}</h3>
          <p className="mt-2 inline-flex items-center gap-2 text-base font-semibold text-gray-800 lg:text-lg">
            <Clock weight="fill" className="size-4 text-primary" aria-hidden="true" />
            <span>
              Bắt đầu hàng ngày lúc <span className="text-primary">{PROMO_BANNER.startAt}</span>
            </span>
          </p>
        </div>

        <p className="max-w-md text-center text-sm leading-7 font-light text-gray-500 md:text-left lg:text-base">
          Nhận <strong className="font-bold text-primary">MIỄN PHÍ VẬN CHUYỂN* & 5%</strong> phần
          thưởng trên mỗi đơn hàng với chương trình khách hàng thân thiết của FoneZone.
        </p>

        <Button
          asChild
          size="xl"
          className="group shrink-0 rounded-full font-semibold text-white shadow-lg hover:-translate-y-0.5 hover:shadow-xl"
        >
          <Link to={PROMO_BANNER.url}>
            {PROMO_BANNER.buttonText}
            <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </Button>
      </div>
    </div>
  </section>
);

export default PromoBanner;
