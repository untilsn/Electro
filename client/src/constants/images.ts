import about1 from "@/assets/images/about1.webp";
import about2 from "@/assets/images/about2.webp";
import banner1 from "@/assets/images/banner1.webp";
import banner2 from "@/assets/images/banner2.webp";
import brand1 from "@/assets/images/brand1.webp";
import brand2 from "@/assets/images/brand2.webp";
import brand3 from "@/assets/images/brand3.webp";
import brand4 from "@/assets/images/brand4.webp";
import brand5 from "@/assets/images/brand5.webp";
import cod from "@/assets/images/cod.webp";
import couponBanner from "@/assets/images/coupon_banner.webp";
import demoProduct1 from "@/assets/images/demo_product1.webp";
import demoProduct2 from "@/assets/images/demo_product2.webp";
import errorBg from "@/assets/images/error_bg.webp";
import pageHeader from "@/assets/images/page_header.webp";
import paypal from "@/assets/images/paypal.webp";
import promoBanner from "@/assets/images/promo_banner.webp";
import subBanner1 from "@/assets/images/sub_banner1.webp";
import subBanner2 from "@/assets/images/sub_banner2.webp";
import subBanner3 from "@/assets/images/sub_banner3.webp";

export const IMAGES = {
  about: {
    primary: about1,
    secondary: about2,
    /** Cặp ảnh chồng nhau ở mục "Chúng tôi là ai" (tạm dùng ảnh banner có sẵn) */
    story: { primary: banner1, secondary: banner2 },
  },

  banners: {
    primary: banner1,
    secondary: banner2,
    coupon: couponBanner,
    promo: promoBanner,
    sub: [subBanner1, subBanner2, subBanner3],
    /** Nền thẻ "Chuyên gia khuyên dùng" ở mục Sản phẩm thịnh hành (tạm dùng ảnh có sẵn) */
    trending: about2,
  },

  /** Logo thương hiệu hiển thị ở dải brand trang chủ */
  brands: [brand1, brand2, brand3, brand4, brand5],

  /** Ảnh sản phẩm mẫu – dùng luân phiên cho dữ liệu demo cho tới khi có ảnh thật từ API */
  products: {
    demo: [demoProduct1, demoProduct2],
  },

  payment: {
    cod,
    paypal,
  },

  common: {
    errorBackground: errorBg,
    pageHeader,
  },
} as const;
