import { yupResolver } from "@hookform/resolvers/yup";
import { CircleNotch } from "@phosphor-icons/react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useChangePassword } from "@/hooks/useProfile";
import type { MyProfile } from "@/types/user";
import { getErrorData } from "@/utils/error";
import { changePasswordSchema, type ChangePasswordValues } from "@/validator/profileValidator";

import FormField from "./FormField";

interface ChangePasswordFormProps {
  loginMethod: MyProfile["loginMethod"];
}

const ChangePasswordForm = ({ loginMethod }: ChangePasswordFormProps) => {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ChangePasswordValues>({
    resolver: yupResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const { mutate: changePassword, isPending } = useChangePassword();

  const onSubmit = (values: ChangePasswordValues) =>
    changePassword(values, {
      onSuccess: () => reset(),
      onError: (error) => {
        // Server báo sai mật khẩu hiện tại: gắn lỗi ngay vào ô đó (toast đã hiện ở hook)
        const message = getErrorData<{ errors: Record<string, string> }>(error)?.errors
          ?.currentPassword;
        if (message) setError("currentPassword", { message });
      },
    });

  return (
    <section aria-labelledby="change-password-title" className="space-y-6">
      <h2 id="change-password-title" className="text-xl font-bold text-gray-800">
        Đổi mật khẩu
      </h2>

      {loginMethod === "google" ? (
        <p className="text-sm text-gray-600">
          Tài khoản của bạn đăng nhập bằng Google nên không có mật khẩu để thay đổi.
        </p>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
          <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
            <FormField
              label="Mật khẩu hiện tại"
              htmlFor="current-password"
              error={errors.currentPassword?.message}
            >
              <Input
                id="current-password"
                type="password"
                autoComplete="current-password"
                aria-invalid={Boolean(errors.currentPassword)}
                className="h-10"
                {...register("currentPassword")}
              />
            </FormField>

            {/* Ô trống để mật khẩu mới và xác nhận nằm cùng một hàng trên desktop */}
            <div className="hidden sm:block" aria-hidden="true" />

            <FormField
              label="Mật khẩu mới"
              htmlFor="new-password"
              hint="Tối thiểu 8 ký tự, có chữ và số."
              error={errors.newPassword?.message}
            >
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.newPassword)}
                className="h-10"
                {...register("newPassword")}
              />
            </FormField>

            <FormField
              label="Xác nhận mật khẩu mới"
              htmlFor="confirm-password"
              error={errors.confirmPassword?.message}
            >
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.confirmPassword)}
                className="h-10"
                {...register("confirmPassword")}
              />
            </FormField>
          </div>

          <Button type="submit" size="lg" disabled={isPending} aria-busy={isPending}>
            {isPending && <CircleNotch className="animate-spin" aria-hidden="true" />}
            Đổi mật khẩu
          </Button>
        </form>
      )}
    </section>
  );
};

export default ChangePasswordForm;
