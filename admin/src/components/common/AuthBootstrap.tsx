import { useEffect, useState, type ReactNode } from "react";

import PageLoader from "@/components/common/PageLoader";
import { LOGOUT_BROADCAST_KEY } from "@/hooks/useAuth";
import { refreshSession } from "@/lib/axios";
import { queryClient } from "@/lib/queryClient";
import { useAppDispatch } from "@/redux/hooks";
import { clearUser } from "@/redux/slices/userSlice";

/**
 * Mở/reload trang thì access token (chỉ nằm trong Redux) đã mất.
 * Gọi refresh bằng refresh token trong cookie để lấy lại access token + user rồi mới render app.
 * Chưa đăng nhập, refresh token hết hạn hoặc tài khoản không phải admin -> coi như khách.
 *
 * Đồng thời lắng nghe đăng xuất ở tab khác để tab này cũng thoát theo.
 */
export default function AuthBootstrap({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    refreshSession()
      .catch(() => dispatch(clearUser()))
      .finally(() => setReady(true));
  }, [dispatch]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== LOGOUT_BROADCAST_KEY) return;
      dispatch(clearUser()); // ProtectedRoute sẽ đưa về trang đăng nhập
      queryClient.clear();
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [dispatch]);

  return ready ? children : <PageLoader />;
}
