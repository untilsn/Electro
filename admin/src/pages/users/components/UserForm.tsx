import { useState } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { CircleNotch, Eye, EyeSlash, FloppyDisk, Info, MagicWand } from "@phosphor-icons/react";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";

import Field from "@/components/common/Field";
import StickyActionBar from "@/components/common/StickyActionBar";
import UserAvatar from "@/components/common/UserAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useCreateUser, useUpdateUser } from "@/hooks/useUsers";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { PATHS } from "@/routers/paths";
import type { AdminUser, UserRole } from "@/types/user";
import { getErrorMessage } from "@/utils/error";
import { applyServerErrors } from "@/utils/formErrors";
import { ROLE_LABEL } from "@/utils/user";
import {
  userCreateSchema,
  userEditSchema,
  type UserFormValues,
} from "@/validator/userValidator";

import { LoginMethodBadge, UserRoleBadge, UserStatusBadge } from "./UserBadges";

interface UserFormProps {
  mode: "create" | "edit";
  /** Bắt buộc khi mode = "edit" */
  user?: AdminUser;
}

const ROLE_OPTIONS = (Object.keys(ROLE_LABEL) as UserRole[]).map((role) => ({
  value: role,
  label: ROLE_LABEL[role],
}));

const PASSWORD_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

/** Mật khẩu ngẫu nhiên 12 ký tự, luôn có cả chữ lẫn số (khớp quy tắc của server) */
const generatePassword = () => {
  const bytes = crypto.getRandomValues(new Uint32Array(12));
  const chars = Array.from(bytes, (value) => PASSWORD_CHARS[value % PASSWORD_CHARS.length]);
  if (!/\d/.test(chars.join(""))) chars[0] = "7";
  if (!/[A-Za-z]/.test(chars.join(""))) chars[1] = "k";
  return chars.join("");
};

const toFormValues = (user?: AdminUser): UserFormValues => ({
  name: user?.name ?? "",
  email: user?.email ?? "",
  phone: user?.phone ?? "",
  password: "",
  role: user?.role ?? "user",
});

/**
 * Form dùng chung cho trang Thêm và trang Sửa (full page, không modal).
 * - Thêm: email + mật khẩu do admin đặt, tài khoản dùng được ngay (đã xác minh).
 * - Sửa: email không đổi được; mật khẩu để trống = giữ nguyên; vai trò & khóa đổi ở trang riêng.
 * - Có thay đổi chưa lưu mà rời trang -> hiện modal cảnh báo.
 */
export default function UserForm({ mode, user }: UserFormProps) {
  const navigate = useNavigate();
  const isEdit = mode === "edit" && user !== undefined;
  const canResetPassword = isEdit && user.loginMethod === "email";

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    control,
    formState: { errors, isDirty },
  } = useForm<UserFormValues>({
    resolver: yupResolver(isEdit ? userEditSchema : userCreateSchema) as unknown as Resolver<UserFormValues>,
    defaultValues: toFormValues(user),
  });

  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser(user?.id ?? "");
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { dialog, allowLeave } = useUnsavedChangesGuard(isDirty && !saving);

  const role = useWatch({ control, name: "role" });

  const onSubmit = async (values: UserFormValues) => {
    setSaving(true);

    try {
      let saved: AdminUser;
      if (isEdit) {
        saved = await updateMutation.mutateAsync({
          name: values.name,
          phone: values.phone,
          ...(values.password ? { password: values.password } : {}),
        });
      } else {
        saved = await createMutation.mutateAsync({
          name: values.name,
          email: values.email,
          password: values.password,
          role: values.role as UserRole,
          ...(values.phone ? { phone: values.phone } : {}),
        });
      }

      toast.success(isEdit ? "Đã cập nhật người dùng" : "Đã tạo người dùng mới");
      allowLeave();
      navigate(PATHS.userDetail(saved.id), { replace: true });
    } catch (error) {
      setSaving(false);
      if (applyServerErrors(error, setError).applied) {
        toast.error("Vui lòng kiểm tra lại các trường báo lỗi");
        return;
      }
      toast.error(getErrorMessage(error));
    }
  };

  const cancelTo = isEdit ? PATHS.userDetail(user.id) : PATHS.users;

  const passwordField = (
    <Field
      label={isEdit ? "Mật khẩu mới" : "Mật khẩu"}
      htmlFor="user-password"
      required={!isEdit}
      error={errors.password?.message}
      hint={
        isEdit
          ? "Để trống để giữ nguyên mật khẩu hiện tại. Tối thiểu 8 ký tự, có cả chữ và số."
          : "Tối thiểu 8 ký tự, có cả chữ và số. Hãy gửi mật khẩu này cho người dùng và nhắc họ đổi sau khi đăng nhập."
      }
    >
      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Input
            id="user-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder={isEdit ? "Nhập để đặt lại mật khẩu" : "Nhập mật khẩu"}
            aria-invalid={errors.password ? true : undefined}
            className="pr-12"
            {...register("password")}
          />
          <Button
            variant="ghost"
            size="icon-xs"
            className="absolute top-1/2 right-2.5 -translate-y-1/2"
            aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((prev) => !prev)}
          >
            {showPassword ? <EyeSlash className="size-4" /> : <Eye className="size-4" />}
          </Button>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setValue("password", generatePassword(), { shouldDirty: true, shouldValidate: true });
            setShowPassword(true);
          }}
        >
          <MagicWand /> Tạo ngẫu nhiên
        </Button>
      </div>
    </Field>
  );

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Thông tin cơ bản</CardTitle>
              </CardHeader>

              <div className="grid gap-5">
                <Field
                  label="Họ và tên"
                  htmlFor="user-name"
                  required
                  error={errors.name?.message}
                >
                  <Input
                    id="user-name"
                    autoFocus={!isEdit}
                    placeholder="Ví dụ: Nguyễn Văn An"
                    maxLength={60}
                    aria-invalid={errors.name ? true : undefined}
                    {...register("name")}
                  />
                </Field>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Email"
                    htmlFor="user-email"
                    required={!isEdit}
                    error={errors.email?.message}
                    hint={isEdit ? "Email là định danh đăng nhập nên không thể thay đổi." : undefined}
                  >
                    {isEdit ? (
                      <Input id="user-email" value={user.email} readOnly disabled />
                    ) : (
                      <Input
                        id="user-email"
                        type="email"
                        autoComplete="off"
                        placeholder="ten@example.com"
                        aria-invalid={errors.email ? true : undefined}
                        {...register("email")}
                      />
                    )}
                  </Field>

                  <Field
                    label="Số điện thoại"
                    htmlFor="user-phone"
                    error={errors.phone?.message}
                    hint="Không bắt buộc. Bỏ trống để xóa số hiện có."
                  >
                    <Input
                      id="user-phone"
                      type="tel"
                      inputMode="tel"
                      placeholder="0901234567"
                      aria-invalid={errors.phone ? true : undefined}
                      {...register("phone")}
                    />
                  </Field>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>{isEdit ? "Đặt lại mật khẩu" : "Mật khẩu đăng nhập"}</CardTitle>
                  {isEdit && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      Chỉ dùng khi người dùng quên mật khẩu và không tự khôi phục được.
                    </p>
                  )}
                </div>
              </CardHeader>

              {isEdit && !canResetPassword ? (
                <p className="flex items-start gap-2 rounded-xl bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
                  <Info className="mt-0.5 size-4 shrink-0" />
                  Tài khoản này đăng nhập bằng Google nên không có mật khẩu để đặt lại.
                </p>
              ) : (
                passwordField
              )}
            </Card>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28">
            {isEdit ? (
              <Card>
                <CardHeader className="mb-4">
                  <CardTitle>Tài khoản</CardTitle>
                </CardHeader>

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <UserAvatar src={user.avatar} name={user.name} className="size-14 text-lg" />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{user.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <UserRoleBadge role={user.role} />
                    <UserStatusBadge isBanned={user.isBanned} />
                    <LoginMethodBadge method={user.loginMethod} />
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-xl bg-muted/50 px-4 py-3">
                    <p className="text-sm text-muted-foreground">Khóa tài khoản, đổi vai trò</p>
                    <Link
                      to={PATHS.userStatus(user.id)}
                      className="shrink-0 text-sm font-medium text-primary underline-offset-4 hover:underline"
                    >
                      Mở trang riêng
                    </Link>
                  </div>
                </div>
              </Card>
            ) : (
              <Card>
                <CardHeader className="mb-4">
                  <CardTitle>Vai trò</CardTitle>
                </CardHeader>

                <div className="space-y-4">
                  <Field label="Quyền của tài khoản" htmlFor="user-role">
                    <Select
                      id="user-role"
                      value={role}
                      onValueChange={(next) =>
                        setValue("role", next as UserRole, { shouldDirty: true })
                      }
                      options={ROLE_OPTIONS}
                      aria-label="Vai trò"
                    />
                  </Field>

                  {role === "admin" ? (
                    <p
                      role="status"
                      className="rounded-xl bg-warning/10 px-4 py-3 text-sm text-warning"
                    >
                      Có toàn quyền trang quản trị: sản phẩm, đơn hàng, người dùng... Chỉ cấp
                      cho người bạn tin tưởng.
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Mua hàng và đánh giá như khách hàng bình thường, không vào được trang quản
                      trị.
                    </p>
                  )}
                </div>
              </Card>
            )}
          </aside>
        </div>

        <StickyActionBar>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {isDirty ? (
              <span className="inline-flex items-center gap-2 text-warning">
                <span className="size-2 rounded-full bg-current" /> Có thay đổi chưa lưu
              </span>
            ) : isEdit ? (
              "Chưa có thay đổi"
            ) : (
              "Điền thông tin rồi bấm Tạo người dùng"
            )}
          </p>

          <div className="flex gap-2">
            <Button variant="outline" disabled={saving} onClick={() => navigate(cancelTo)}>
              Hủy
            </Button>
            <Button type="submit" disabled={saving || (isEdit && !isDirty)}>
              {saving ? <CircleNotch className="animate-spin" /> : <FloppyDisk weight="bold" />}
              {isEdit ? "Lưu thay đổi" : "Tạo người dùng"}
            </Button>
          </div>
        </StickyActionBar>
      </form>

      {dialog}
    </>
  );
}
