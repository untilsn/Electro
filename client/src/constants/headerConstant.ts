import {
  ChatCircleDots,
  Heart,
  Package,
  ShoppingBag,
  Ticket,
  User,
  UserCircle,
  type Icon,
} from "@phosphor-icons/react";

export interface NavItem {
  id: number;
  title: string;
  url: string;
  /** Chỉ active khi khớp chính xác (dùng cho "/") */
  end?: boolean;
}

export interface ActionItem {
  id: "account" | "wishlist" | "cart";
  label: string;
  path: string;
  icon: Icon;
}

export interface AccountMenuItem {
  id: string;
  label: string;
  path: string;
  icon: Icon;
  /** Mục chat: chỉ hiện cho tài khoản được chat (role `user`) và có badge tin chưa đọc */
  chat?: boolean;
}

export const HEADER_CONTACT = {
  label: "+0123 456 789",
  href: "tel:+0123456789",
};

export const HEADER_LINKS = {
  login: "/auth/login",
  shop: "/shop",
} as const;

/** Menu điều hướng chính. "Hồ sơ" đã chuyển sang HEADER_ACCOUNT_MENU (dropdown). */
export const HEADER_NAVBAR: NavItem[] = [
  { id: 1, title: "Trang chủ", url: "/", end: true },
  { id: 2, title: "Cửa hàng", url: "/shop" },
  { id: 3, title: "Mã giảm giá", url: "/coupons" },
  { id: 4, title: "Giới thiệu", url: "/about" },
  { id: 5, title: "Blogs", url: "/blog" },
];

export const HEADER_ACTION: ActionItem[] = [
  { id: "account", label: "Tài khoản", path: "/profile", icon: UserCircle },
  { id: "wishlist", label: "Yêu thích", path: "/wishlist", icon: Heart },
  { id: "cart", label: "Giỏ hàng", path: "/cart", icon: ShoppingBag },
];

/** Dropdown "Hồ sơ" (desktop) + khối tài khoản (mobile). Đăng xuất xử lý riêng bằng useAuth. */
export const HEADER_ACCOUNT_MENU: AccountMenuItem[] = [
  { id: "profile", label: "Hồ sơ", path: "/profile/account", icon: User },
  { id: "orders", label: "Đơn hàng", path: "/profile/orders", icon: Package },
  { id: "coupons", label: "Mã giảm giá", path: "/profile/coupons", icon: Ticket },
  { id: "chat", label: "Tin nhắn", path: "/profile/chat", icon: ChatCircleDots, chat: true },
];
