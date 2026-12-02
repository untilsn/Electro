import {
  DotsThreeVertical,
  Eye,
  PencilSimple,
  ShieldCheck,
  Trash,
} from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip } from "@/components/ui/tooltip";
import { PATHS } from "@/routers/paths";
import type { AdminUser } from "@/types/user";

interface UserRowActionsProps {
  user: AdminUser;
  /** Là chính tài khoản đang đăng nhập: không cho khóa / đổi quyền / xóa */
  isSelf: boolean;
  onDelete: (user: AdminUser) => void;
}

export default function UserRowActions({ user, isSelf, onDelete }: UserRowActionsProps) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Tooltip content="Sửa thông tin" side="top">
        <Link
          to={PATHS.userEdit(user.id)}
          aria-label={`Sửa người dùng ${user.name}`}
          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        >
          <PencilSimple className="size-4.5" />
        </Link>
      </Tooltip>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={`Thêm thao tác cho ${user.name}`}>
            <DotsThreeVertical className="size-5" weight="bold" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="min-w-56">
          <DropdownMenuItem asChild>
            <Link to={PATHS.userDetail(user.id)}>
              <Eye /> Xem chi tiết
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to={PATHS.userEdit(user.id)}>
              <PencilSimple /> Sửa thông tin
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild disabled={isSelf}>
            <Link to={PATHS.userStatus(user.id)}>
              <ShieldCheck /> Trạng thái &amp; vai trò
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem danger onSelect={() => onDelete(user)}>
            <Trash /> Xóa người dùng
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
