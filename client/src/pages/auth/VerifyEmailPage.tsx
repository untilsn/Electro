import toast from "react-hot-toast";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

import { authApi } from "@/api/authApi";
import { PATHS } from "@/routers/paths";
import type { VerifyEmailState } from "@/types/auth";

import OtpStep from "./components/OtpStep";

export default function VerifyEmailPage() {
  const state = useLocation().state as VerifyEmailState | null;
  const navigate = useNavigate();

  // Vào thẳng trang này mà không qua đăng ký/đăng nhập -> không biết email nào cần xác minh
  if (!state?.email) return <Navigate to={PATHS.register} replace />;

  return (
    <OtpStep
      initial={state}
      title="Xác minh email"
      verifyFn={authApi.verifyAccount}
      resendFn={authApi.resendOtp}
      onVerified={() => {
        toast.success("Xác minh thành công, hãy đăng nhập để tiếp tục");
        navigate(PATHS.login, { replace: true });
      }}
      otherEmailPath={PATHS.register}
    />
  );
}
