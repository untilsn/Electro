import { GearSix, SignOut } from "@phosphor-icons/react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Link } from "react-router-dom";

import UserAvatar from "@/components/common/UserAvatar";
import { useAuth } from "@/hooks/useAuth";
import { PATHS } from "@/routers/paths";

const itemClass =
  "flex h-10 cursor-pointer items-center gap-3 rounded-xl px-3 text-sm outline-none transition-colors";

/** Menu tài khoản ở góc phải header (Radix: có điều hướng bàn phím, Esc, trả focus) */
export default function AccountMenu() {
  const { user, logout } = useAuth();
  const name = user?.name ?? "";

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label="Menu tài khoản"
          className="ml-1 flex rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
        >
          <UserAvatar src={user?.avatar} name={name} className="size-11 text-base" />
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={12}
          className="z-50 w-64 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-2xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
        >
          <div className="px-3 py-2">
            <p className="truncate font-medium">{name}</p>
            <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
          </div>

          <DropdownMenu.Separator className="my-1 h-px bg-border" />

          <DropdownMenu.Item asChild>
            <Link
              to={PATHS.settings}
              className={`${itemClass} text-muted-foreground data-[highlighted]:bg-muted data-[highlighted]:text-foreground`}
            >
              <GearSix className="size-5" />
              Cài đặt
            </Link>
          </DropdownMenu.Item>

          <DropdownMenu.Item
            onSelect={() => void logout()}
            className={`${itemClass} text-danger data-[highlighted]:bg-danger/10`}
          >
            <SignOut className="size-5" />
            Đăng xuất
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
