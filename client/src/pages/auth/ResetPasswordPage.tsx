import { useState } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { LockKey, Lock } from "@phosphor-icons/react";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

import { authApi } from "@/api/authApi";
import { PATHS } from "@/routers/paths";
import type { VerifyEmailState } from "@/types/auth";
import { getErrorMessage } from "@/utils/error";
import { resetPasswordSchema, type ResetPasswordValues } from "@/validator/authValidator";

import AuthField from "./components/AuthField";
import AuthHeader from "./components/AuthHeader";
import AuthSubmitButton from "./components/AuthSubmitButton";
import OtpStep from "./components/OtpStep";

/** Bước 3: nhập mật khẩu mới (reset_token chỉ nằm trong bộ nhớ, không lưu ở đâu cả) */
function NewPasswordForm({ resetToken }: { resetToken: string }) {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordValues>({
    resolver: yupResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const { mutate: resetPassword, isPending } = useMutation({
    mutationFn: authApi.resetPassword,
    onSuccess: () => {
      toast.success("Đổi mật khẩu thành công, hãy đăng nhập lại");
      navigate(PATHS.login, { replace: true });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Không thể đặt lại mật khẩu"));
      // 401: reset_token hết hạn (10 phút) -> làm lại từ đầu
      if (isAxiosError(error) && error.response?.status === 401) {
        navigate(PATHS.forgotPassword, { replace: true });
      }
    },
  });

  return (
    <>
      <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-primary-light text-primary">
        <LockKey weight="fill" className="size-6" aria-hidden="true" />
      </span>

      <AuthHeader
        title="Đặt mật khẩu mới"
        subtitle="Mã OTP đã đúng. Hãy chọn mật khẩu mới cho tài khoản của bạn."
      />

      <form
        onSubmit={handleSubmit(({ password }) =>
          resetPassword({ reset_token: resetToken, new_password: password }),
        )}
        noValidate
      >
        <AuthField
          label="Mật khẩu mới"
          icon={Lock}
          type="password"
          autoComplete="new-password"
          placeholder="Tối thiểu 8 ký tự, có chữ và số"
          error={errors.password?.message}
          {...register("password")}
        />
        <AuthField
          label="Xác nhận mật khẩu"
          icon={Lock}
          type="password"
          autoComplete="new-password"
          placeholder="Nhập lại mật khẩu mới"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <div className="pt-1">
          <AuthSubmitButton loading={isPending}>Đổi mật khẩu</AuthSubmitButton>
        </div>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
  const state = useLocation().state as VerifyEmailState | null;
  const [resetToken, setResetToken] = useState<string | null>(null);

  // Vào thẳng trang này mà không qua "quên mật khẩu" -> không biết email nào
  if (!state?.email) return <Navigate to={PATHS.forgotPassword} replace />;

  if (!resetToken) {
    return (
      <OtpStep
        initial={state}
        title="Nhập mã xác nhận"
        verifyFn={authApi.verifyResetOtp}
        resendFn={authApi.forgotPassword}
        onVerified={(data) => setResetToken(data.reset_token)}
        otherEmailPath={PATHS.forgotPassword}
      />
    );
  }

  return <NewPasswordForm resetToken={resetToken} />;
}
