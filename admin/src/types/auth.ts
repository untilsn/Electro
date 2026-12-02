import type { UserProfile } from "@/redux/slices/userSlice";

export interface LoginPayload {
  email: string;
  password: string;
}

/** Response của POST /auth/login và POST /auth/refresh-token */
export interface AuthResponse {
  success: boolean;
  message: string;
  access_token: string;
  user: UserProfile;
}
