import { List, MagnifyingGlass } from "@phosphor-icons/react";
import { useMatches } from "react-router-dom";

import AccountMenu from "@/components/common/AccountMenu";
import ThemeToggle from "@/components/common/ThemeToggle";
import { Tooltip } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import type { RouteHandle } from "@/types/router";

const iconButtonClass =
  "flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40";

/** Tiêu đề trang lấy từ `handle` của route khớp sâu nhất */
const useRouteHandle = (): RouteHandle | undefined => {
  const matches = useMatches();
  for (let i = matches.length - 1; i >= 0; i--) {
    const handle = matches[i].handle as RouteHandle | undefined;
    if (handle) return handle;
  }
  return undefined;
};

interface HeaderProps {
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
}

export default function Header({ onOpenMobileMenu, onOpenSearch }: HeaderProps) {
  const { user } = useAuth();
  const handle = useRouteHandle();

  const firstName = user?.name.trim().split(" ").at(-1) ?? "";
  const title = handle?.withUserName ? `${handle.title}, ${firstName}` : handle?.title;

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 bg-background/85 px-4 py-5 backdrop-blur sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Mở menu"
          className={`${iconButtonClass} lg:hidden`}
        >
          <List className="size-6" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold sm:text-3xl">{title}</h1>
          {handle?.subtitle && (
            <p className="mt-0.5 truncate text-sm text-muted-foreground sm:text-base">
              {handle.subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <Tooltip content="Tìm kiếm (Ctrl K)">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Tìm kiếm"
            className={iconButtonClass}
          >
            <MagnifyingGlass className="size-6" />
          </button>
        </Tooltip>

        <Tooltip content="Đổi giao diện sáng / tối">
          <ThemeToggle />
        </Tooltip>

        <AccountMenu />
      </div>
    </header>
  );
}
