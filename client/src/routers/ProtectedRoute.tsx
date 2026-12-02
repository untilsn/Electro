import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAppSelector } from "@/redux/hooks";
import { selectIsAuthenticated, selectUser, type UserRole } from "@/redux/slices/userSlice";

import { PATHS } from "./paths";

interface ProtectedRouteProps {
  /** Nếu truyền vào, chỉ các role này được truy cập */
  roles?: UserRole[];
}

export default function ProtectedRoute({ roles }: ProtectedRouteProps) {
  const location = useLocation();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const user = useAppSelector(selectUser);

  if (!isAuthenticated) {
    return <Navigate to={PATHS.login} state={{ from: location }} replace />;
  }

  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to={PATHS.home} replace />;
  }

  return <Outlet />;
}
