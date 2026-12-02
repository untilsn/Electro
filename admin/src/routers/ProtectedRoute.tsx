import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAppSelector } from "@/redux/hooks";
import { selectIsAuthenticated, selectUser } from "@/redux/slices/userSlice";

import { PATHS } from "./paths";

/** Toàn bộ admin chỉ cho role `admin` vào; ai khác đều đưa về trang đăng nhập */
export default function ProtectedRoute() {
  const location = useLocation();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const user = useAppSelector(selectUser);

  if (!isAuthenticated || user?.role !== "admin") {
    return <Navigate to={PATHS.login} state={{ from: location }} replace />;
  }

  return <Outlet />;
}
