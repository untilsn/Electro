import {
  ChatCircleDots,
  Folders,
  GearSix,
  Newspaper,
  Package,
  SealCheck,
  ShoppingBag,
  SquaresFour,
  Ticket,
  UsersThree,
  type Icon,
} from "@phosphor-icons/react";

import { PATHS } from "@/routers/paths";

export interface NavItem {
  label: string;
  to: string;
  icon: Icon;
  /** Key số đếm hiện bên phải (xem useNavBadges) */
  badgeKey?: "orders" | "messages";
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    title: "Tổng quan",
    items: [
      { label: "Dashboard", to: PATHS.dashboard, icon: SquaresFour },
      { label: "Sản phẩm", to: PATHS.products, icon: Package },
      { label: "Đơn hàng", to: PATHS.orders, icon: ShoppingBag, badgeKey: "orders" },
      { label: "Tin nhắn", to: PATHS.messages, icon: ChatCircleDots, badgeKey: "messages" },
      { label: "Người dùng", to: PATHS.users, icon: UsersThree },
    ],
  },
  {
    title: "Cửa hàng",
    items: [
      { label: "Danh mục", to: PATHS.categories, icon: Folders },
      { label: "Thương hiệu", to: PATHS.brands, icon: SealCheck },
      { label: "Mã giảm giá", to: PATHS.coupons, icon: Ticket },
      { label: "Bài viết", to: PATHS.blogs, icon: Newspaper },
    ],
  },
  {
    title: "Hệ thống",
    items: [{ label: "Cài đặt", to: PATHS.settings, icon: GearSix }],
  },
];
