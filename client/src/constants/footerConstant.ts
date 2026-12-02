import { IMAGES } from "./images";

export interface FooterLink {
  label: string;
  url: string;
}

export interface FooterColumn {
  id: string;
  title: string;
  links: FooterLink[];
}

export const FOOTER_DESCRIPTION =
  "Cửa hàng điện thoại, máy tính bảng và phụ kiện chính hãng. Giá tốt, giao nhanh toàn quốc, bảo hành uy tín.";

/** Một số đường dẫn (about, faq, policies...) chưa có trang – sẽ ra 404 cho tới khi bạn tạo route */
export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    id: "useful",
    title: "Liên Kết Hữu Ích",
    links: [
      { label: "Về chúng tôi", url: "/about" },
      { label: "Dịch vụ của chúng tôi", url: "/services" },
      { label: "Hướng dẫn mua hàng", url: "/guides/how-to-buy" },
      { label: "Câu hỏi thường gặp", url: "/faq" },
      { label: "Liên hệ", url: "/contact" },
    ],
  },
  {
    id: "service",
    title: "Chăm Sóc Khách Hàng",
    links: [
      { label: "Phương thức thanh toán", url: "/policies/payment" },
      { label: "Cam kết hoàn tiền", url: "/policies/money-back" },
      { label: "Chính sách đổi trả", url: "/policies/returns" },
      { label: "Chính sách vận chuyển", url: "/policies/shipping" },
      { label: "Điều khoản và điều kiện", url: "/policies/terms" },
      { label: "Chính sách bảo mật", url: "/policies/privacy" },
    ],
  },
  {
    id: "account",
    title: "Tài Khoản",
    links: [
      { label: "Đăng nhập", url: "/auth/login" },
      { label: "Xem giỏ hàng", url: "/cart" },
      { label: "Danh sách yêu thích", url: "/wishlist" },
      { label: "Theo dõi đơn hàng", url: "/profile/orders" },
      { label: "Trợ giúp", url: "/help" },
    ],
  },
];

/** `className` chỉnh riêng từng ảnh: logo PayPal có viền trắng rất rộng nên cắt bớt bằng object-cover */
export const PAYMENT_METHODS = [
  {
    id: "cod",
    name: "Thanh toán khi nhận hàng (COD)",
    image: IMAGES.payment.cod,
    className: "size-9 object-contain",
  },
  {
    id: "paypal",
    name: "PayPal",
    image: IMAGES.payment.paypal,
    className: "h-9 w-20 object-cover",
  },
];
