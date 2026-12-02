import type { UserRole } from "@/redux/slices/userSlice";

/** Tỉnh/Thành phố hoặc Phường/Xã: code (dạng chuỗi) + tên, khớp với server */
export interface AddressPlace {
  code: string;
  name: string;
}

export interface UserAddress {
  /** Số nhà, tên đường */
  addressLine: string;
  province: AddressPlace | null;
  ward: AddressPlace | null;
}

/** Hồ sơ đầy đủ từ GET /users/me (khác UserProfile trong Redux chỉ giữ thông tin tối thiểu) */
export interface MyProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string | null;
  role: UserRole;
  loginMethod: "email" | "google";
  createdAt: string;
  address: UserAddress;
}

/** Email không có trong payload: server không cho sửa email */
export interface UpdateProfilePayload {
  name: string;
  phone: string;
  address: UserAddress;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

/** Response của các API /users/me trả về hồ sơ */
export interface ProfileResponse {
  success: boolean;
  message?: string;
  data: MyProfile;
}
