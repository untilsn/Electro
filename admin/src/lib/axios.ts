import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import toast from "react-hot-toast";

import { AUTH_ENDPOINTS } from "@/api/endpoints";
import { clearUser, setCredentials } from "@/redux/slices/userSlice";
import { store } from "@/redux/store";
import type { AuthResponse } from "@/types/auth";

const baseConfig = {
  baseURL: import.meta.env.VITE_BACKEND_URL,
  withCredentials: true, // gửi/nhận refresh token qua cookie
  timeout: 15_000,
};

/** Axios dùng cho mọi API của admin: tự gắn access token và tự refresh khi bị 401 */
export const axiosAdmin = axios.create({
  ...baseConfig,
  headers: { "Content-Type": "application/json" },
});

// Instance riêng, không có interceptor: chỉ dùng để gọi refresh (tránh vòng lặp 401 -> refresh -> 401)
const refreshClient = axios.create(baseConfig);

// Dùng chung 1 promise: reload trang (kể cả StrictMode) hoặc nhiều request 401 cùng lúc chỉ refresh 1 lần
let refreshPromise: Promise<string> | null = null;

/**
 * Đổi refresh token (cookie) lấy access token + thông tin user mới, lưu vào Redux.
 * Trả về access token mới; ném lỗi nếu chưa đăng nhập hoặc refresh token hết hạn.
 *
 * Lưu ý riêng của admin: tài khoản không phải admin vẫn refresh được (cookie dùng chung với client),
 * nên ở đây chặn luôn – không đưa user thường vào Redux của admin.
 */
export const refreshSession = (): Promise<string> => {
  refreshPromise ??= refreshClient
    .post<AuthResponse>(AUTH_ENDPOINTS.refresh)
    .then(({ data }) => {
      if (data.user.role !== "admin") throw new Error("NOT_ADMIN");
      store.dispatch(setCredentials({ profile: data.user, accessToken: data.access_token }));
      return data.access_token;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
};

axiosAdmin.interceptors.request.use((config) => {
  const token = store.getState().user.accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const isAuthRequest = (url?: string) =>
  Object.values(AUTH_ENDPOINTS).some((endpoint) => url?.includes(endpoint));

axiosAdmin.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;

    if (
      error.response?.status !== 401 ||
      !original ||
      original._retry ||
      isAuthRequest(original.url)
    ) {
      return Promise.reject(error);
    }

    original._retry = true;

    let token: string;
    try {
      token = await refreshSession();
    } catch (refreshError) {
      // Phiên hết hạn -> ProtectedRoute sẽ đưa về trang đăng nhập (kèm trang hiện tại để quay lại sau).
      // `id` cố định để nhiều request 401 cùng lúc chỉ hiện một thông báo.
      if (store.getState().user.profile) {
        toast.error("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại", { id: "session-expired" });
      }
      store.dispatch(clearUser());
      return Promise.reject(refreshError);
    }

    original.headers.Authorization = `Bearer ${token}`;
    return axiosAdmin(original);
  },
);

export default axiosAdmin;
