import { yupResolver } from "@hookform/resolvers/yup";
import { CircleNotch } from "@phosphor-icons/react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { useUpdateProfile } from "@/hooks/useProfile";
import { useProvinces, useWards } from "@/hooks/useVnAddress";
import type { MyProfile } from "@/types/user";
import { findPlace, withStoredPlace } from "@/utils/address";
import { profileSchema, type ProfileFormValues } from "@/validator/profileValidator";

import AvatarUploader from "./AvatarUploader";
import FormField from "./FormField";

const toFormValues = (profile: MyProfile): ProfileFormValues => ({
  name: profile.name,
  phone: profile.phone,
  addressLine: profile.address.addressLine,
  provinceCode: profile.address.province?.code ?? "",
  wardCode: profile.address.ward?.code ?? "",
});

interface PersonalInfoFormProps {
  profile: MyProfile;
}

/** Avatar + form thông tin cá nhân và địa chỉ (một nút Lưu cho cả hai) */
const PersonalInfoForm = ({ profile }: PersonalInfoFormProps) => {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: yupResolver(profileSchema),
    defaultValues: toFormValues(profile),
  });
  const { mutate: updateProfile, isPending } = useUpdateProfile();

  const provinceCode = useWatch({ control, name: "provinceCode" });
  const wardCode = useWatch({ control, name: "wardCode" });
  const provincesQuery = useProvinces();
  const wardsQuery = useWards(provinceCode);

  const provinceOptions = withStoredPlace(
    provincesQuery.data ?? [],
    profile.address.province,
    provinceCode,
  );
  const wardOptions = withStoredPlace(wardsQuery.data ?? [], profile.address.ward, wardCode);

  const onSubmit = (values: ProfileFormValues) =>
    updateProfile(
      {
        name: values.name,
        phone: values.phone,
        address: {
          addressLine: values.addressLine,
          province: findPlace(values.provinceCode, provinceOptions),
          ward: findPlace(values.wardCode, wardOptions),
        },
      },
      // Làm mới form theo dữ liệu server trả về để nút Lưu trở lại trạng thái "chưa thay đổi"
      { onSuccess: (updated) => reset(toFormValues(updated)) },
    );

  return (
    <section aria-labelledby="personal-info-title" className="space-y-6">
      <h2 id="personal-info-title" className="text-xl font-bold text-gray-800">
        Thông tin cá nhân
      </h2>

      <AvatarUploader name={profile.name} avatar={profile.avatar} />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
        <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <FormField label="Họ và tên" htmlFor="profile-name" error={errors.name?.message}>
            <Input
              id="profile-name"
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              className="h-10"
              {...register("name")}
            />
          </FormField>

          <FormField label="Số điện thoại" htmlFor="profile-phone" error={errors.phone?.message}>
            <Input
              id="profile-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="0901234567"
              aria-invalid={Boolean(errors.phone)}
              className="h-10"
              {...register("phone")}
            />
          </FormField>

          <FormField
            label="Email"
            htmlFor="profile-email"
            hint="Email không thể thay đổi."
            className="sm:col-span-2"
          >
            <Input
              id="profile-email"
              type="email"
              value={profile.email}
              readOnly
              disabled
              className="h-10 bg-gray-100"
            />
          </FormField>
        </div>

        <div className="space-y-4">
          <h3 className="text-base font-semibold text-gray-800">Địa chỉ</h3>

          <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
            <FormField label="Tỉnh/Thành phố" htmlFor="profile-province">
              <Controller
                control={control}
                name="provinceCode"
                render={({ field }) => (
                  <NativeSelect
                    id="profile-province"
                    {...field}
                    disabled={provincesQuery.isLoading}
                    onChange={(event) => {
                      field.onChange(event);
                      // Đổi tỉnh thì danh sách phường/xã khác -> bỏ phường/xã đã chọn
                      setValue("wardCode", "", { shouldDirty: true, shouldValidate: false });
                    }}
                  >
                    <option value="">
                      {provincesQuery.isLoading ? "Đang tải..." : "Chọn Tỉnh/Thành phố"}
                    </option>
                    {provinceOptions.map((province) => (
                      <option key={province.code} value={province.code}>
                        {province.name}
                      </option>
                    ))}
                  </NativeSelect>
                )}
              />
              {provincesQuery.isError && <RetryHint onRetry={() => provincesQuery.refetch()} />}
            </FormField>

            <FormField label="Phường/Xã" htmlFor="profile-ward" error={errors.wardCode?.message}>
              <Controller
                control={control}
                name="wardCode"
                render={({ field }) => (
                  <NativeSelect
                    id="profile-ward"
                    {...field}
                    aria-invalid={Boolean(errors.wardCode)}
                    disabled={!provinceCode || wardsQuery.isLoading}
                  >
                    <option value="">
                      {!provinceCode
                        ? "Chọn Tỉnh/Thành phố trước"
                        : wardsQuery.isLoading
                          ? "Đang tải..."
                          : "Chọn Phường/Xã"}
                    </option>
                    {wardOptions.map((ward) => (
                      <option key={ward.code} value={ward.code}>
                        {ward.name}
                      </option>
                    ))}
                  </NativeSelect>
                )}
              />
              {wardsQuery.isError && <RetryHint onRetry={() => wardsQuery.refetch()} />}
            </FormField>

            <FormField
              label="Số nhà, tên đường"
              htmlFor="profile-address-line"
              error={errors.addressLine?.message}
              className="sm:col-span-2"
            >
              <Input
                id="profile-address-line"
                autoComplete="street-address"
                placeholder="Ví dụ: 12 Lê Lợi"
                aria-invalid={Boolean(errors.addressLine)}
                className="h-10"
                {...register("addressLine")}
              />
            </FormField>
          </div>
        </div>

        <Button type="submit" size="lg" disabled={!isDirty || isPending} aria-busy={isPending}>
          {isPending && <CircleNotch className="animate-spin" aria-hidden="true" />}
          Lưu thay đổi
        </Button>
      </form>
    </section>
  );
};

/** Báo lỗi khi không tải được danh sách địa giới hành chính, kèm nút thử lại */
const RetryHint = ({ onRetry }: { onRetry: () => void }) => (
  <p role="alert" className="text-xs text-danger-hover">
    Không tải được danh sách.{" "}
    <button type="button" onClick={onRetry} className="font-medium underline">
      Thử lại
    </button>
  </p>
);

export default PersonalInfoForm;
