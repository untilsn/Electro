import { Crown, GoogleLogo, Envelope, User } from "@phosphor-icons/react";

import { Badge } from "@/components/ui/badge";
import type { LoginMethod, UserRole } from "@/types/user";
import { LOGIN_METHOD_LABEL, ROLE_LABEL } from "@/utils/user";

/** Chấm + chữ: không chỉ dựa vào màu để phân biệt trạng thái */
export function UserStatusBadge({ isBanned }: { isBanned: boolean }) {
  return (
    <Badge variant={isBanned ? "danger" : "success"}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {isBanned ? "Đã khóa" : "Đang hoạt động"}
    </Badge>
  );
}

export function UserRoleBadge({ role }: { role: UserRole }) {
  const RoleIcon = role === "admin" ? Crown : User;
  return (
    <Badge variant={role === "admin" ? "primary" : "muted"}>
      <RoleIcon className="size-3.5" weight={role === "admin" ? "fill" : "regular"} />
      {ROLE_LABEL[role]}
    </Badge>
  );
}

export function LoginMethodBadge({ method }: { method: LoginMethod }) {
  const MethodIcon = method === "google" ? GoogleLogo : Envelope;
  return (
    <Badge variant="muted">
      <MethodIcon className="size-3.5" />
      {LOGIN_METHOD_LABEL[method]}
    </Badge>
  );
}
