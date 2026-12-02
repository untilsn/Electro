import { yupResolver } from "@hookform/resolvers/yup";
import { CircleNotch, EnvelopeSimple, Lock, WarningCircle } from "@phosphor-icons/react";
import { useForm } from "react-hook-form";

import FormField from "@/components/common/FormField";
import Logo from "@/components/common/Logo";
import ThemeToggle from "@/components/common/ThemeToggle";
import { Button } from "@/components/ui/button";
import { useLogin } from "@/hooks/useAuth";
import { getErrorMessage } from "@/utils/error";
import { loginSchema, type LoginValues } from "@/validator/authValidator";

export default function LoginPage() {
  const { mutate: login, isPending, error, reset } = useLogin();
  const {
    register,
    handleSubmit,
    setFocus,
    resetField,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: yupResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: LoginValues) =>
    login(values, {
      // Đăng nhập thất bại: xóa mật khẩu và đưa con trỏ về ô mật khẩu để nhập lại
      onError: () => {
        resetField("password");
        setFocus("password");
      },
    });

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-10">
      {/* Vệt sáng nền: 30% violet, 10% coral */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -left-40 size-120 rounded-full bg-primary/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -bottom-40 size-96 rounded-full bg-secondary/10 blur-3xl"
      />

      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="relative w-full max-w-md rounded-3xl border border-border/60 bg-card p-8 shadow-card sm:p-10">
        <Logo />

        <div className="mt-8 mb-6">
          <h1 className="text-2xl font-semibold">Đăng nhập quản trị</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Dành cho tài khoản quản trị viên của Electro.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger"
          >
            <WarningCircle weight="fill" className="mt-0.5 size-5 shrink-0" />
            <p>{getErrorMessage(error, "Đăng nhập thất bại")}</p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} onChange={() => error && reset()} noValidate>
          <FormField
            label="Địa chỉ email"
            icon={EnvelopeSimple}
            type="email"
            autoComplete="username"
            autoFocus
            placeholder="admin@electro.vn"
            error={errors.email?.message}
            {...register("email")}
          />
          <FormField
            label="Mật khẩu"
            icon={Lock}
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register("password")}
          />

          <Button type="submit" size="lg" className="mt-3 w-full" disabled={isPending}>
            {isPending && <CircleNotch className="animate-spin" />}
            {isPending ? "Đang đăng nhập..." : "Đăng nhập"}
          </Button>
        </form>
      </div>
    </div>
  );
}
