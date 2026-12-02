import { axiosAdmin } from "@/lib/axios";
import type { AuthResponse, LoginPayload } from "@/types/auth";

import { AUTH_ENDPOINTS } from "./endpoints";

export const authApi = {
  login: (payload: LoginPayload) =>
    axiosAdmin.post<AuthResponse>(AUTH_ENDPOINTS.login, payload).then((res) => res.data),

  logout: () => axiosAdmin.post(AUTH_ENDPOINTS.logout),
};
