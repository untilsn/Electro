import { useEffect, useState, type ReactNode } from "react";

import PageLoader from "@/components/common/PageLoader";
import { refreshSession } from "@/lib/axios";
import { useAppDispatch } from "@/redux/hooks";
import { clearUser } from "@/redux/slices/userSlice";

/**
 * Mở/reload trang thì access token (chỉ nằm trong Redux) đã mất.
 * Gọi refresh bằng refresh token trong cookie để lấy lại access token + user rồi mới render app.
 * Chưa đăng nhập hoặc refresh token hết hạn -> coi như khách.
 */
export default function AuthBootstrap({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    refreshSession()
      .catch(() => dispatch(clearUser()))
      .finally(() => setReady(true));
  }, [dispatch]);

  return ready ? children : <PageLoader />;
}
