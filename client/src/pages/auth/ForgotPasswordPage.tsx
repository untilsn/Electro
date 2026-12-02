import { yupResolver } from "@hookform/resolvers/yup";
import { ArrowLeft, EnvelopeSimple } from "@phosphor-icons/react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";

import { useForgotPassword } from "@/hooks/useAuth";
import { PATHS } from "@/routers/paths";
import { forgotPasswordSchema, type ForgotPasswordValues } from "@/validator/authValidator";

import AuthField from "./components/AuthField";
import AuthHeader from "./components/AuthHeader";
import AuthSubmitButton from "./components/AuthSubmitButton";

export default function ForgotPasswordPage() {
  const { mutate: sendOtp, isPending } = useForgotPassword();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({
    resolver: yupResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  return (
    <>
      <AuthHeader
        title="Quên mật khẩu?"
        subtitle="Đừng lo! Nhập email đã đăng ký, chúng tôi sẽ gửi mã OTP để bạn đặt lại mật khẩu."
      />

      <form onSubmit={handleSubmit((values) => sendOtp(values))} noValidate>
        <AuthField
          label="Địa chỉ email"
          icon={EnvelopeSimple}
          type="email"
          autoComplete="email"
          placeholder="your@gmail.com"
          error={errors.email?.message}
          {...register("email")}
        />

        <div className="pt-1">
          <AuthSubmitButton loading={isPending}>Gửi mã OTP</AuthSubmitButton>
        </div>
      </form>

      <p className="mt-5 text-center text-sm">
        <Link
          to={PATHS.login}
          className="inline-flex items-center gap-2 font-medium text-gray-800 transition-colors hover:text-primary"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Quay lại đăng nhập
        </Link>
      </p>
    </>
  );
}
