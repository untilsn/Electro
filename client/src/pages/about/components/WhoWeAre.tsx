import { ArrowRight } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { WHO_WE_ARE } from "@/constants/aboutConstant";
import { PATHS } from "@/routers/paths";

/** "Chúng tôi là ai": chữ bên trái, hai ảnh chồng lệch nhau bên phải (ảnh nhỏ có viền trắng cùng màu nền trang để cắt góc ảnh lớn) */
const WhoWeAre = () => (
  <section aria-labelledby="who-we-are-title" className="py-16 lg:py-24">
    <div className="container grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
      <div>
        <h2 id="who-we-are-title" className="text-3xl font-medium text-gray-800 lg:text-4xl">
          {WHO_WE_ARE.title}
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-primary-hover">{WHO_WE_ARE.subtitle}</p>
        <p className="mt-5 text-[15px] leading-loose font-light text-gray-700">
          {WHO_WE_ARE.description}
        </p>

        <Button
          asChild
          variant="outline"
          size="lg"
          className="mt-8 border-primary-hover bg-transparent font-normal tracking-wide text-primary-hover uppercase shadow-none hover:bg-primary hover:text-primary-foreground"
        >
          <Link to={PATHS.shop}>
            Khám phá cửa hàng
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>

      <div className="relative mx-auto aspect-[1.3] w-full max-w-xl lg:mr-0 lg:ml-auto">
        <img
          src={WHO_WE_ARE.primaryImage}
          alt="Điện thoại thông minh trên bục trưng bày"
          loading="lazy"
          decoding="async"
          className="absolute bottom-0 left-0 h-[80%] w-[76%] rounded-[24px] object-cover object-[78%_center]"
        />
        <img
          src={WHO_WE_ARE.secondaryImage}
          alt="Điện thoại màu xanh trên nền xanh dương"
          loading="lazy"
          decoding="async"
          className="absolute top-0 right-0 h-[86%] w-[38%] rounded-[24px] object-cover object-[82%_center] ring-10 ring-white sm:ring-14"
        />
      </div>
    </div>
  </section>
);

export default WhoWeAre;
