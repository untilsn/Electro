import { useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { authApi } from "@/api/authApi";
import { queryClient } from "@/lib/queryClient";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  clearUser,
  selectIsAuthenticated,
  selectUser,
  setCredentials,
} from "@/redux/slices/userSlice";
import { PATHS } from "@/routers/paths";

/** Ghi vào localStorage để các tab admin khác (sự kiện `storage`) cùng đăng xuất – xem AuthBootstrap */
export const LOGOUT_BROADCAST_KEY = "electro-admin:logout";

/** Admin hiện tại + đăng xuất (dùng ở header, menu...) */
export const useAuth = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector(selectUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const logout = useCallback(async () => {
    try {
      await authApi.logout(); // server xóa cookie refresh token
    } catch {
      // Server lỗi vẫn đăng xuất phía admin
    }

    dispatch(clearUser());
    queryClient.clear();

    try {
      localStorage.setItem(LOGOUT_BROADCAST_KEY, String(Date.now()));
    } catch {
      // bỏ qua: chỉ mất việc báo cho tab khác
    }

    toast.success("Đã đăng xuất");
    navigate(PATHS.login, { replace: true });
  }, [dispatch, navigate]);

  return { user, isAuthenticated, logout };
};

/**
 * Đăng nhập xong chỉ cần lưu credentials: GuestRoute thấy đã đăng nhập sẽ tự chuyển
 * về trang trước đó (state.from) hoặc /dashboard.
 *
 * Lỗi (sai mật khẩu, không phải admin, bị khóa, bị giới hạn lượt thử...) hiển thị ngay
 * trong form qua `error` của mutation, nên không bật toast lỗi ở đây.
 */
export const useLogin = () => {
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: ({ access_token, user }) => {
      // Server đã chặn tài khoản không phải admin; kiểm tra lại ở đây để phòng thủ nhiều lớp
      if (user.role !== "admin") {
        toast.error("Tài khoản này không có quyền truy cập trang quản trị");
        return;
      }
      dispatch(setCredentials({ profile: user, accessToken: access_token }));
      toast.success(`Chào mừng ${user.name} quay trở lại!`);
    },
  });
};
