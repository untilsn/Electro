import type { Pagination, SortOrder } from "@/types/common";

export type UserRole = "user" | "admin";
export type LoginMethod = "email" | "google";

export interface UserPlace {
  code: string;
  name: string;
}

export interface UserAddress {
  addressLine: string;
  province: UserPlace | null;
  ward: UserPlace | null;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string | null;
  role: UserRole;
  loginMethod: LoginMethod;
  isAccountVerify: boolean;
  isBanned: boolean;
  address: UserAddress;
  createdAt: string;
  updatedAt: string;
  /** Số đánh giá sản phẩm – người dùng đã có đánh giá thì không xóa được (chỉ khóa) */
  reviewCount: number;
  /** Chỉ có ở API chi tiết / sửa / đổi trạng thái / đổi vai trò, không có ở danh sách */
  wishlistCount?: number;
  couponCount?: number;
}

export interface UserSummary {
  total: number;
  active: number;
  banned: number;
  admins: number;
}

export type UserSortBy = "name" | "email" | "role" | "isBanned" | "createdAt";

export interface UserListParams {
  page: number;
  limit: number;
  search?: string;
  role?: UserRole;
  isBanned?: boolean;
  sortBy: UserSortBy;
  sortOrder: SortOrder;
}

export interface UserListResult {
  items: AdminUser[];
  pagination: Pagination;
  summary: UserSummary;
}

/** Body của POST /admin/users */
export interface UserCreatePayload {
  name: string;
  email: string;
  phone?: string;
  password: string;
  role: UserRole;
}

/** Body của PUT /admin/users/:id – email không sửa được */
export interface UserUpdatePayload {
  name?: string;
  /** Chuỗi rỗng = xóa số điện thoại */
  phone?: string;
  /** Có giá trị = đặt lại mật khẩu (chỉ tài khoản đăng nhập bằng email) */
  password?: string;
}
