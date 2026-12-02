import type { LoginMethod, UserAddress, UserRole } from "@/types/user";

export const ROLE_LABEL: Record<UserRole, string> = {
  user: "Người dùng",
  admin: "Quản trị viên",
};

export const LOGIN_METHOD_LABEL: Record<LoginMethod, string> = {
  email: "Email",
  google: "Google",
};

/** "12 Nguyễn Huệ, Phường Bến Nghé, TP. Hồ Chí Minh" – thiếu phần nào bỏ phần đó; trống hết trả về "" */
export const formatUserAddress = (address: UserAddress) =>
  [address.addressLine, address.ward?.name, address.province?.name]
    .filter((part): part is string => Boolean(part))
    .join(", ");
