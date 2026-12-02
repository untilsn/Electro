import { Controller, type UseFormReturn } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { NOTE_MAX_LENGTH } from "@/constants/checkoutConstant";
import FormField from "@/pages/profile/components/FormField";
import type { AddressPlace } from "@/types/user";
import type { CheckoutFormValues } from "@/validator/checkoutValidator";

interface QueryState {
  isLoading: boolean;
  isError: boolean;
  refetch: () => unknown;
}

interface ShippingFormProps {
  form: UseFormReturn<CheckoutFormValues>;
  provinceOptions: AddressPlace[];
  wardOptions: AddressPlace[];
  provincesQuery: QueryState;
  wardsQuery: QueryState;
  disabled?: boolean;
}

/** Báo lỗi khi không tải được danh sách địa giới hành chính, kèm nút thử lại */
const RetryHint = ({ onRetry }: { onRetry: () => unknown }) => (
  <p role="alert" className="text-xs text-danger-hover">
    Không tải được danh sách.{" "}
    <button type="button" onClick={() => void onRetry()} className="font-medium underline">
      Thử lại
    </button>
  </p>
);

/** Khối "Thông tin giao hàng": người nhận, SĐT, địa chỉ (Tỉnh -> Phường/Xã -> số nhà) và ghi chú */
const ShippingForm = ({
  form,
  provinceOptions,
  wardOptions,
  provincesQuery,
  wardsQuery,
  disabled,
}: ShippingFormProps) => {
  const {
    register,
    control,
    setValue,
    watch,
    formState: { errors },
  } = form;

  const provinceCode = watch("provinceCode");
  const noteLength = watch("note")?.length ?? 0;

  return (
    <section aria-labelledby="shipping-title" className="space-y-5">
      <h2 id="shipping-title" className="text-xl font-bold text-gray-800">
        Thông tin giao hàng
      </h2>

      <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <FormField
          label="Họ và tên người nhận"
          htmlFor="checkout-name"
          error={errors.name?.message}
        >
          <Input
            id="checkout-name"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            disabled={disabled}
            className="h-10"
            {...register("name")}
          />
        </FormField>

        <FormField label="Số điện thoại" htmlFor="checkout-phone" error={errors.phone?.message}>
          <Input
            id="checkout-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="0901234567"
            aria-invalid={Boolean(errors.phone)}
            disabled={disabled}
            className="h-10"
            {...register("phone")}
          />
        </FormField>

        <FormField
          label="Tỉnh/Thành phố"
          htmlFor="checkout-province"
          error={errors.provinceCode?.message}
        >
          <Controller
            control={control}
            name="provinceCode"
            render={({ field }) => (
              <NativeSelect
                id="checkout-province"
                {...field}
                aria-invalid={Boolean(errors.provinceCode)}
                disabled={disabled || provincesQuery.isLoading}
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
          {provincesQuery.isError && <RetryHint onRetry={provincesQuery.refetch} />}
        </FormField>

        <FormField label="Phường/Xã" htmlFor="checkout-ward" error={errors.wardCode?.message}>
          <Controller
            control={control}
            name="wardCode"
            render={({ field }) => (
              <NativeSelect
                id="checkout-ward"
                {...field}
                aria-invalid={Boolean(errors.wardCode)}
                disabled={disabled || !provinceCode || wardsQuery.isLoading}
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
          {wardsQuery.isError && <RetryHint onRetry={wardsQuery.refetch} />}
        </FormField>

        <FormField
          label="Số nhà, tên đường"
          htmlFor="checkout-address-line"
          error={errors.addressLine?.message}
          className="sm:col-span-2"
        >
          <Input
            id="checkout-address-line"
            autoComplete="street-address"
            placeholder="Ví dụ: 12 Lê Lợi"
            aria-invalid={Boolean(errors.addressLine)}
            disabled={disabled}
            className="h-10"
            {...register("addressLine")}
          />
        </FormField>

        <FormField
          label="Ghi chú đơn hàng (không bắt buộc)"
          htmlFor="checkout-note"
          error={errors.note?.message}
          hint={`${noteLength}/${NOTE_MAX_LENGTH} ký tự`}
          className="sm:col-span-2"
        >
          <Textarea
            id="checkout-note"
            placeholder="Ví dụ: giao giờ hành chính, gọi trước khi giao…"
            aria-invalid={Boolean(errors.note)}
            disabled={disabled}
            {...register("note")}
          />
        </FormField>
      </div>
    </section>
  );
};

export default ShippingForm;
