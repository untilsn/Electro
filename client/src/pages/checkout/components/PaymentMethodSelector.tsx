import type { UseFormRegister } from "react-hook-form";

import { PAYMENT_METHOD_OPTIONS } from "@/constants/checkoutConstant";
import { cn } from "@/lib/utils";
import type { PaymentMethod } from "@/types/order";
import type { CheckoutFormValues } from "@/validator/checkoutValidator";

interface PaymentMethodSelectorProps {
  register: UseFormRegister<CheckoutFormValues>;
  selected: PaymentMethod;
  error?: string;
  disabled?: boolean;
}

/** Chọn phương thức thanh toán: mỗi lựa chọn là một thẻ có radio gốc (bàn phím + đọc màn hình dùng được) */
const PaymentMethodSelector = ({
  register,
  selected,
  error,
  disabled,
}: PaymentMethodSelectorProps) => (
  <fieldset className="space-y-3" disabled={disabled}>
    <legend className="text-xl font-bold text-gray-800">Phương thức thanh toán</legend>

    <div className="space-y-3">
      {PAYMENT_METHOD_OPTIONS.map(({ value, label, description, icon: MethodIcon }) => {
        const checked = selected === value;

        return (
          <label
            key={value}
            className={cn(
              "flex cursor-pointer items-start gap-3 border p-4 transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/40",
              checked
                ? "border-primary bg-primary-light"
                : "border-border bg-white hover:border-gray-400",
            )}
          >
            <input
              type="radio"
              value={value}
              className="mt-1 size-4 accent-primary-active"
              {...register("paymentMethod")}
            />
            <MethodIcon className="mt-0.5 size-6 shrink-0 text-gray-700" aria-hidden="true" />
            <span className="space-y-0.5">
              <span className="block font-semibold text-gray-800">{label}</span>
              <span className="block text-sm font-light text-gray-600">{description}</span>
            </span>
          </label>
        );
      })}
    </div>

    {error && (
      <p role="alert" className="text-xs text-danger-hover">
        {error}
      </p>
    )}
  </fieldset>
);

export default PaymentMethodSelector;
