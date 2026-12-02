import { ArrowUpRight, SidebarSimple, Storefront, X } from "@phosphor-icons/react";
import { Link, useMatch } from "react-router-dom";

import Logo from "@/components/common/Logo";
import { Tooltip } from "@/components/ui/tooltip";
import { NAV_GROUPS, type NavItem } from "@/constants/navConstant";
import { useNavBadges } from "@/hooks/useNavBadges";
import { cn } from "@/lib/utils";

const CLIENT_URL = import.meta.env.VITE_CLIENT_URL ?? "http://localhost:3000";

interface SidebarItemProps {
  item: NavItem;
  badge: number;
  collapsed: boolean;
  onNavigate: () => void;
}

/**
 * Một mục menu. Dùng <Link> + useMatch thay vì <NavLink className={fn}>:
 * Tooltip (Radix asChild) gộp className bằng chuỗi nên không nhận className dạng hàm.
 * `end: false` giúp /products/create và /products/:id/edit vẫn sáng mục "Sản phẩm".
 */
function SidebarItem({ item, badge, collapsed, onNavigate }: SidebarItemProps) {
  const isActive = useMatch({ path: item.to, end: false }) !== null;

  return (
    <Tooltip content={item.label} side="right" disabled={!collapsed}>
      <Link
        to={item.to}
        onClick={onNavigate}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "group relative flex h-12 items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
          collapsed && "lg:justify-center lg:px-0",
          isActive
            ? "bg-accent text-foreground"
            : "text-muted-foreground hover:bg-muted hover:text-foreground",
        )}
      >
        <item.icon
          className={cn("size-6 shrink-0", isActive && "text-primary")}
          weight={isActive ? "fill" : "regular"}
        />
        <span className={cn("flex-1 truncate", collapsed && "lg:hidden")}>{item.label}</span>

        {badge > 0 && (
          <span
            className={cn(
              "flex size-6 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground",
              collapsed && "lg:absolute lg:top-1.5 lg:right-3 lg:size-4 lg:text-[10px]",
            )}
          >
            {badge}
          </span>
        )}
      </Link>
    </Tooltip>
  );
}

interface SidebarProps {
  /** Thu gọn chỉ còn icon (chỉ áp dụng từ màn hình lớn) */
  collapsed: boolean;
  onToggleCollapse: () => void;
  /** Ngăn kéo trên mobile */
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const badges = useNavBadges();

  return (
    <>
      {/* Lớp phủ khi mở ngăn kéo trên mobile */}
      <div
        aria-hidden="true"
        onClick={onCloseMobile}
        className={cn(
          "fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        aria-label="Menu quản trị"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border/60 bg-sidebar text-sidebar-foreground transition-all duration-300",
          "lg:sticky lg:top-0 lg:z-30 lg:h-screen lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          collapsed ? "lg:w-22" : "lg:w-72",
        )}
      >
        {/* Logo + nút thu gọn */}
        <div
          className={cn(
            "flex h-20 items-center justify-between px-6",
            collapsed && "lg:justify-center lg:px-0",
          )}
        >
          <Logo
            iconOnly={collapsed}
            className={cn(collapsed && "max-lg:[&>span:last-child]:inline")}
          />

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Mở rộng menu" : "Thu gọn menu"}
            className={cn(
              "hidden size-9 items-center justify-center rounded-xl text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40 lg:flex",
              collapsed && "lg:hidden",
            )}
          >
            <SidebarSimple className="size-5" />
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Đóng menu"
            className="flex size-9 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Mở rộng lại khi đang thu gọn (nút thu gọn ở trên bị ẩn) */}
        {collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Mở rộng menu"
            className="mx-auto mb-3 hidden size-9 items-center justify-center rounded-xl text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40 lg:flex"
          >
            <SidebarSimple className="size-5 rotate-180" />
          </button>
        )}

        {/* Điều hướng */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-4 pb-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              <p
                className={cn(
                  "mb-2 px-3 text-xs font-medium tracking-wider text-muted-foreground uppercase",
                  collapsed && "lg:hidden",
                )}
              >
                {group.title}
              </p>

              <ul className="space-y-1">
                {group.items.map((item) => (
                  <li key={item.to}>
                    <SidebarItem
                      item={item}
                      badge={item.badgeKey ? badges[item.badgeKey] : 0}
                      collapsed={collapsed}
                      onNavigate={onCloseMobile}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Lối tắt tới cửa hàng (đổi giao diện sáng/tối nằm ở header) */}
        <div className="p-4">
          <Tooltip content="Xem cửa hàng" side="right" disabled={!collapsed}>
            <a
              href={CLIENT_URL}
              target="_blank"
              rel="noreferrer"
              className={cn(
                "flex h-12 items-center gap-3 rounded-xl px-3 text-[15px] font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40",
                collapsed && "lg:justify-center lg:px-0",
              )}
            >
              <Storefront className="size-6 shrink-0" />
              <span className={cn("flex-1 truncate", collapsed && "lg:hidden")}>Xem cửa hàng</span>
              <ArrowUpRight className={cn("size-4 shrink-0", collapsed && "lg:hidden")} />
            </a>
          </Tooltip>
        </div>
      </aside>
    </>
  );
}
