import { yupResolver } from "@hookform/resolvers/yup";
import { EnvelopeSimple, Lock } from "@phosphor-icons/react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";

import { useLogin } from "@/hooks/useAuth";
import { PATHS } from "@/routers/paths";
import { loginSchema, type LoginValues } from "@/validator/authValidator";

import AuthDivider from "./components/AuthDivider";
import AuthField from "./components/AuthField";
import AuthHeader from "./components/AuthHeader";
import AuthSubmitButton from "./components/AuthSubmitButton";
import GoogleButton from "./components/GoogleButton";

export default function LoginPage() {
  const { mutate: login, isPending } = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: yupResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  return (
    <>
      <AuthHeader
        title="Đăng nhập Electro!"
        subtitle="Vui lòng đăng nhập vào tài khoản của bạn và bắt đầu cuộc phiêu lưu."
      />

      <form onSubmit={handleSubmit((values) => login(values))} noValidate>
        <div>
          <AuthField
            label="Địa chỉ email"
            icon={EnvelopeSimple}
            type="email"
            autoComplete="email"
            placeholder="your@gmail.com"
            error={errors.email?.message}
            {...register("email")}
          />
          <AuthField
            label="Mật khẩu"
            icon={Lock}
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register("password")}
          />
        </div>

        <div className="mb-4 flex justify-end">
          <Link
            to={PATHS.forgotPassword}
            className="text-sm font-medium text-primary transition-colors hover:text-primary-hover hover:underline"
          >
            Quên mật khẩu?
          </Link>
        </div>

        <AuthSubmitButton loading={isPending}>Đăng nhập</AuthSubmitButton>
      </form>

      <div className="my-5">
        <AuthDivider>hoặc tiếp tục với</AuthDivider>
      </div>

      <GoogleButton>Đăng nhập bằng Google</GoogleButton>

      <p className="mt-5 text-center text-sm font-light text-gray-800">
        Bạn chưa có tài khoản?{" "}
        <Link
          to={PATHS.register}
          className="font-medium text-primary transition-colors hover:text-primary-hover hover:underline"
        >
          Đăng ký ngay
        </Link>
      </p>
    </>
  );
}
