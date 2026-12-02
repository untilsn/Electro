import { CaretDown, SignOut, User } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import ChatUnreadBadge from "@/components/chat/ChatUnreadBadge";
import { useAuth } from "@/hooks/useAuth";

import { useAccountMenuItems, useHeaderUser } from "../hooks/useHeaderState";

const ITEM_CLASS =
  "flex w-full items-center justify-between px-4 py-3 text-[13px] font-medium text-gray-800 transition-colors";

/** Dropdown tài khoản trên thanh nav (chỉ hiện khi đã đăng nhập). Mở bằng hover hoặc focus. */
const UserMenu = () => {
  const { isAuthenticated, userName } = useHeaderUser();
  const { logout } = useAuth();
  const menuItems = useAccountMenuItems();

  if (!isAuthenticated) return <div aria-hidden="true" />;

  return (
    <div className="group relative flex justify-end">
      <button
        type="button"
        className="flex items-center gap-2 px-4 py-3.5 text-[13px] font-medium text-gray-800 transition-colors duration-200 group-focus-within:text-primary group-hover:text-primary"
      >
        <span className="relative">
          <User className="size-4" aria-hidden="true" />
          {/* Chấm đỏ báo có tin nhắn mới ngay cả khi dropdown đang đóng */}
          <ChatUnreadBadge dot className="absolute -top-1 -right-1 ring-2 ring-white" />
        </span>
        <span className="max-w-28 truncate">{userName || "Tài khoản"}</span>
        <CaretDown
          className="size-3.5 transition-transform duration-200 group-focus-within:rotate-180 group-hover:rotate-180"
          aria-hidden="true"
        />
      </button>

      <ul className="invisible absolute top-full right-0 z-50 w-56 translate-y-2 overflow-hidden bg-white opacity-0 shadow-card transition-all duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
        {menuItems.map(({ id, label, path, icon: Icon, chat }) => (
          <li key={id}>
            <Link to={path} className={`${ITEM_CLASS} hover:bg-primary-light hover:text-primary`}>
              <span className="flex items-center gap-2">
                {label}
                {chat && <ChatUnreadBadge />}
              </span>
              <Icon className="size-4" aria-hidden="true" />
            </Link>
          </li>
        ))}

        <li className="border-t border-border">
          <button
            type="button"
            onClick={logout}
            className={`${ITEM_CLASS} hover:bg-danger-light hover:text-danger-hover`}
          >
            Đăng xuất
            <SignOut className="size-4" aria-hidden="true" />
          </button>
        </li>
      </ul>
    </div>
  );
};

export default UserMenu;
