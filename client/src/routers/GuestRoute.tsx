import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAppSelector } from "@/redux/hooks";
import { selectIsAuthenticated } from "@/redux/slices/userSlice";

import { PATHS } from "./paths";

/** Trang chỉ dành cho khách (đăng nhập/đăng ký): đã đăng nhập thì chuyển về trang trước đó hoặc trang chủ */
export default function GuestRoute() {
  const location = useLocation();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  if (isAuthenticated) {
    const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname;
    return <Navigate to={from ?? PATHS.home} replace />;
  }

  return <Outlet />;
}
