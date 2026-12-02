import { useEffect } from "react";
import { SignOut, X } from "@phosphor-icons/react";
import { Link, NavLink } from "react-router-dom";

import ChatUnreadBadge from "@/components/chat/ChatUnreadBadge";
import { Logo } from "@/components/common/logo";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

import { HEADER_NAVBAR, HEADER_LINKS } from "@/constants/headerConstant";
import { useAccountMenuItems, useHeaderUser } from "../hooks/useHeaderState";
import type { HeaderCategory } from "../types";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  categories?: HeaderCategory[];
}

const ROW_CLASS =
  "flex w-full items-center gap-3 border-b border-border px-5 py-3.5 text-sm font-medium transition-colors";

const MobileMenu = ({ open, onClose, categories = [] }: MobileMenuProps) => {
  const { isAuthenticated, userName } = useHeaderUser();
  const { logout } = useAuth();
  const menuItems = useAccountMenuItems();

  // Esc để đóng + khóa scroll nền khi menu đang mở
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleLogout = () => {
    onClose();
    logout();
  };

  return (
    <div id="mobile-menu" className="fixed inset-0 z-50 lg:hidden">
      <button
        type="button"
        aria-label="Đóng menu"
        onClick={onClose}
        className="absolute inset-0 animate-in bg-black/50 duration-200 fade-in-0"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Menu điều hướng"
        className="absolute inset-y-0 left-0 flex w-80 max-w-[85%] animate-in flex-col bg-white shadow-lg duration-300 slide-in-from-left"
      >
        <div className="flex items-center justify-between bg-gray-900 px-4 py-4">
          <Logo variant="light" onClick={onClose} />
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng menu"
            className="p-2 text-white transition-colors hover:bg-white/10 hover:text-primary"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Menu điều hướng" className="flex-1 overflow-y-auto">
          <ul>
            {HEADER_NAVBAR.map((item) => (
              <li key={item.id}>
                <NavLink
                  to={item.url}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      ROW_CLASS,
                      isActive
                        ? "bg-primary-light text-primary"
                        : "text-gray-800 hover:bg-gray-100",
                    )
                  }
                >
                  {item.title}
                </NavLink>
              </li>
            ))}
          </ul>

          {categories.length > 0 && (
            <>
              <p className="px-5 pt-5 pb-2 text-xs font-normal text-gray-500">Danh mục sản phẩm</p>
              <ul>
                {categories.map((category) => (
                  <li key={category.id}>
                    <Link
                      to={`${HEADER_LINKS.shop}?category=${category.slug ?? category.id}`}
                      onClick={onClose}
                      className={cn(
                        ROW_CLASS,
                        "font-normal text-gray-800 capitalize hover:bg-gray-100",
                      )}
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </nav>

        <div className="border-t border-border bg-gray-100 p-4">
          {isAuthenticated ? (
            <>
              <p className="mb-2 px-1 text-sm font-light text-gray-500">
                Xin chào, <span className="font-semibold text-gray-800">{userName}</span>
              </p>
              <div className="overflow-hidden bg-white">
                {menuItems.map(({ id, label, path, icon: Icon, chat }) => (
                  <Link
                    key={id}
                    to={path}
                    onClick={onClose}
                    className={cn(ROW_CLASS, "text-gray-800 hover:bg-gray-100")}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {label}
                    {chat && <ChatUnreadBadge className="ml-auto" />}
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={handleLogout}
                  className={cn(
                    ROW_CLASS,
                    "border-b-0 text-gray-800 hover:bg-danger-light hover:text-danger-hover",
                  )}
                >
                  <SignOut className="size-4" aria-hidden="true" />
                  Đăng xuất
                </button>
              </div>
            </>
          ) : (
            <Link
              to={HEADER_LINKS.login}
              onClick={onClose}
              className="flex h-11 items-center justify-center bg-primary text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Đăng nhập / Đăng ký
            </Link>
          )}
        </div>
      </aside>
    </div>
  );
};

export default MobileMenu;
