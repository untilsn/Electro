import { useState } from "react";

import CarouselDots from "@/components/common/CarouselDots";
import SectionHeading from "@/components/common/SectionHeading";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { TESTIMONIALS } from "@/constants/aboutConstant";

/** Lấy chữ cái đầu của hai từ cuối làm avatar (chưa có ảnh đại diện) */
const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

/** "Khách hàng nói gì về chúng tôi": carousel 1 đánh giá/trang, có chấm chuyển trang */
const Testimonials = () => {
  const [api, setApi] = useState<CarouselApi>();

  return (
    <section aria-label="Khách hàng nói gì về chúng tôi" className="py-16 lg:py-24">
      <div className="container">
        <SectionHeading title="Khách Hàng Nói Gì Về Chúng Tôi" className="[&_h2]:font-medium" />

        <Carousel
          setApi={setApi}
          opts={{ loop: true }}
          aria-label="Đánh giá của khách hàng"
          className="mx-auto mt-10 max-w-4xl"
        >
          <CarouselContent>
            {TESTIMONIALS.map((item) => (
              <CarouselItem key={item.id} className="text-center">
                <span
                  aria-hidden="true"
                  className="mx-auto flex size-20 items-center justify-center rounded-full bg-linear-to-br from-primary to-danger text-2xl font-semibold text-white"
                >
                  {getInitials(item.name)}
                </span>

                <blockquote className="mx-auto mt-8 max-w-3xl text-[15px] leading-loose font-light text-gray-700">
                  “{item.quote}”
                </blockquote>

                <p className="mt-4 text-lg font-medium text-gray-800">{item.name}</p>
                <p className="text-sm font-light text-gray-500">{item.role}</p>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>

        <CarouselDots api={api} className="mt-8" />
      </div>
    </section>
  );
};

export default Testimonials;
