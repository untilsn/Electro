import { IMAGES } from "@/constants/images";

import NewsletterForm from "./NewsletterForm";
import ShopSocial from "./ShopSocial";

/** Ảnh nền viền màu + thẻ trắng chia đôi: mạng xã hội | đăng ký nhận ưu đãi */
const SocialNewsletterSection = () => (
  <section aria-label="Mạng xã hội và đăng ký nhận ưu đãi" className="container pt-14 lg:pt-20">
    <div className="relative isolate p-2.5 sm:p-3">
      <img
        src={IMAGES.banners.coupon}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 -z-10 size-full object-cover"
      />

      <div className="bg-white p-8 sm:p-10 lg:p-14">
        <div className="grid gap-10 md:grid-cols-2 md:gap-0 md:divide-x md:divide-border">
          <ShopSocial />
          <NewsletterForm />
        </div>
      </div>
    </div>
  </section>
);

export default SocialNewsletterSection;
