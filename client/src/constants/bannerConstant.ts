import {
  ArrowCounterClockwise,
  Headset,
  ShieldCheck,
  Truck,
  type Icon,
} from "@phosphor-icons/react";

import { IMAGES } from "./images";

/* ---------- Types ---------- */
export interface HeroSlide {
  id: number;
  label: string;
  name: string;
  description: string;
  /** Giá gốc (VND) */
  price: number;
  /** Giá khuyến mãi (VND) */
  salePrice: number;
  image: string;
  buttonText: string;
  url: string;
}

export interface SubBannerItem {
  id: number;
  tag: string;
  name: string;
  image: string;
  buttonText: string;
  url: string;
  /** Số tiền tiết kiệm (VND) – hiện badge nếu có */
  saveAmount?: number;
}

export interface BenefitItem {
  id: number;
  title: string;
  desc: string;
  icon: Icon;
}

/* ---------- Banner chính (carousel) ---------- */
export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 1,
    label: "Ưu đãi hàng ngày",
    name: "iPhone 16 Pro Max 256GB",
    description: "Chip A18 Pro, camera 48MP, khung titan siêu bền. Hỗ trợ trả góp 0%.",
    price: 34990000,
    salePrice: 31990000,
    image: IMAGES.banners.primary,
    buttonText: "Mua ngay",
    url: "/shop?brand=apple",
  },
  {
    id: 2,
    label: "Ưu đãi cuối tuần",
    name: "Samsung Galaxy S25 Ultra",
    description: "Galaxy AI thông minh, camera 200MP và bút S Pen tích hợp.",
    price: 33990000,
    salePrice: 28990000,
    image: IMAGES.banners.secondary,
    buttonText: "Mua ngay",
    url: "/shop?brand=samsung",
  },
];

/* ---------- Banner phụ (3 thẻ bên phải) ---------- */
export const SUB_BANNERS: SubBannerItem[] = [
  {
    id: 1,
    tag: "Bán chạy",
    name: "iPhone 15 128GB",
    image: IMAGES.banners.sub[0],
    buttonText: "Xem ngay",
    url: "/shop?brand=apple",
  },
  {
    id: 2,
    tag: "Xả kho",
    name: "Xiaomi 14T Pro",
    image: IMAGES.banners.sub[1],
    buttonText: "Xem ngay",
    url: "/shop?brand=xiaomi",
    saveAmount: 3000000,
  },
  {
    id: 3,
    tag: "Mới ra mắt",
    name: "Google Pixel 9 Pro",
    image: IMAGES.banners.sub[2],
    buttonText: "Xem ngay",
    url: "/shop?brand=google",
  },
];

/* ---------- Thanh cam kết dịch vụ ---------- */
export const BENEFIT_BAR: BenefitItem[] = [
  { id: 1, title: "Miễn phí vận chuyển", desc: "Đơn hàng 5.000.000đ trở lên", icon: Truck },
  { id: 2, title: "Đổi trả miễn phí", desc: "Trong vòng 30 ngày", icon: ArrowCounterClockwise },
  { id: 3, title: "Hỗ trợ 24/7", desc: "Luôn sẵn sàng giải đáp", icon: Headset },
  { id: 4, title: "Thanh toán an toàn", desc: "Cổng thanh toán uy tín", icon: ShieldCheck },
];

/* ---------- Banner khuyến mãi ---------- */
export const PROMO_BANNER = {
  title: "Ưu đãi mới",
  startAt: "12 giờ",
  buttonText: "Nhận ưu đãi ngay",
  url: "/shop",
};
