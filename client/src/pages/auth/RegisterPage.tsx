import { yupResolver } from "@hookform/resolvers/yup";
import { EnvelopeSimple, Lock, User } from "@phosphor-icons/react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";

import { useRegister } from "@/hooks/useAuth";
import { PATHS } from "@/routers/paths";
import { registerSchema, type RegisterValues } from "@/validator/authValidator";

import AuthDivider from "./components/AuthDivider";
import AuthField from "./components/AuthField";
import AuthHeader from "./components/AuthHeader";
import AuthSubmitButton from "./components/AuthSubmitButton";
import GoogleButton from "./components/GoogleButton";

export default function RegisterPage() {
  const { mutate: registerUser, isPending } = useRegister();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: yupResolver(registerSchema),
    defaultValues: { fullName: "", email: "", password: "", confirmPassword: "" },
  });

  // confirmPassword chỉ để kiểm tra phía client, không gửi lên server
  const onSubmit = ({ fullName, email, password }: RegisterValues) =>
    registerUser({ name: fullName, email, password });

  return (
    <>
      <AuthHeader
        title="Tạo tài khoản Electro!"
        subtitle="Đăng ký chỉ mất một phút để nhận ưu đãi và theo dõi đơn hàng dễ dàng."
      />

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <AuthField
          label="Họ và tên"
          icon={User}
          autoComplete="name"
          placeholder="Nguyễn Văn A"
          error={errors.fullName?.message}
          {...register("fullName")}
        />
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
          placeholder="Nhập lại mật khẩu"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <div className="pt-1">
          <AuthSubmitButton loading={isPending}>Đăng ký</AuthSubmitButton>
        </div>
      </form>

      <div className="my-5">
        <AuthDivider>hoặc tiếp tục với</AuthDivider>
      </div>

      <GoogleButton>Đăng ký bằng Google</GoogleButton>

      <p className="mt-5 text-center text-sm font-light text-gray-800">
        Đã có tài khoản?{" "}
        <Link
          to={PATHS.login}
          className="font-medium text-primary transition-colors hover:text-primary-hover hover:underline"
        >
          Đăng nhập
        </Link>
      </p>
    </>
  );
}
