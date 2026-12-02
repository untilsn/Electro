import { useEffect, useMemo, useState } from "react";
import Autoplay from "embla-carousel-autoplay";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { HERO_SLIDES } from "@/constants/bannerConstant";
import { cn } from "@/lib/utils";

import MainBanner from "./MainBanner";

const ARROW_CLASS =
  "left-4 hidden size-10 border-0 bg-white/90 text-gray-800 opacity-0 shadow-md transition-all hover:bg-primary focus-visible:opacity-100 group-hover:opacity-100 sm:inline-flex";

const MainBannerCarousel = ({ className }: { className?: string }) => {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  // Tự chạy 5s/slide, tạm dừng khi rê chuột; tắt hẳn nếu người dùng bật "giảm chuyển động"
  const plugins = useMemo(
    () => [
      Autoplay({
        delay: 5000,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
        playOnInit: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      }),
    ],
    [],
  );

  useEffect(() => {
    if (!api) return;

    const handleSelect = () => setCurrent(api.selectedScrollSnap());
    api.on("select", handleSelect);
    api.on("reInit", handleSelect);

    return () => {
      api.off("select", handleSelect);
      api.off("reInit", handleSelect);
    };
  }, [api]);

  return (
    <Carousel
      setApi={setApi}
      opts={{ loop: true }}
      plugins={plugins}
      aria-label="Ưu đãi nổi bật"
      className={cn("group min-w-0", className)}
    >
      <CarouselContent className="ml-0">
        {HERO_SLIDES.map((slide, index) => (
          <CarouselItem
            key={slide.id}
            aria-label={`${index + 1} / ${HERO_SLIDES.length}`}
            className="pl-0"
          >
            <MainBanner {...slide} priority={index === 0} />
          </CarouselItem>
        ))}
      </CarouselContent>

      <CarouselPrevious className={ARROW_CLASS} />
      <CarouselNext className={cn(ARROW_CLASS, "right-4 left-auto")} />

      {/* Chấm điều hướng */}
      <div className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-center gap-2 sm:justify-start sm:px-12 lg:px-16">
        {HERO_SLIDES.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            aria-label={`Đến slide ${index + 1}`}
            aria-current={index === current}
            onClick={() => api?.scrollTo(index)}
            className={cn(
              "pointer-events-auto relative h-1 transition-all duration-300 before:absolute before:inset-x-0 before:-inset-y-3 before:content-['']",
              index === current ? "w-10 bg-primary" : "w-6 bg-white/40 hover:bg-white/70",
            )}
          />
        ))}
      </div>
    </Carousel>
  );
};

export default MainBannerCarousel;
