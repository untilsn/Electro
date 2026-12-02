import { axiosClient } from "@/lib/axios";
import type { ChangePasswordPayload, ProfileResponse, UpdateProfilePayload } from "@/types/user";

import { USER_ENDPOINTS } from "./endpoints";

export const userApi = {
  getMe: () => axiosClient.get<ProfileResponse>(USER_ENDPOINTS.me).then((res) => res.data.data),

  updateMe: (payload: UpdateProfilePayload) =>
    axiosClient.patch<ProfileResponse>(USER_ENDPOINTS.me, payload).then((res) => res.data.data),

  /** Gửi multipart; axiosClient mặc định là JSON nên phải ghi đè Content-Type (trình duyệt tự thêm boundary) */
  uploadAvatar: (file: File) => {
    const form = new FormData();
    form.append("avatar", file);

    return axiosClient
      .put<ProfileResponse>(USER_ENDPOINTS.avatar, form, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60_000, // upload ảnh lâu hơn request thường
      })
      .then((res) => res.data.data);
  },

  changePassword: (payload: ChangePasswordPayload) =>
    axiosClient
      .put<{ success: boolean; message: string }>(USER_ENDPOINTS.password, payload)
      .then((res) => res.data),
};
