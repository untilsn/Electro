import { MinusIcon, PlusIcon } from "@phosphor-icons/react";

interface QuantityInputProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

/** Bộ chọn số lượng: - 1 + (không vượt quá tồn kho / giới hạn mỗi đơn) */
const QuantityInput = ({ value, max, onChange, disabled }: QuantityInputProps) => {
  const buttonClass =
    "flex size-10 items-center justify-center text-gray-800 transition-colors hover:bg-gray-200 disabled:pointer-events-none disabled:opacity-40";

  return (
    <div role="group" aria-label="Số lượng" className="inline-flex items-center rounded-full border border-border bg-white">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={disabled || value <= 1}
        aria-label="Giảm số lượng"
        className={`${buttonClass} rounded-l-full`}
      >
        <MinusIcon className="size-4" aria-hidden="true" />
      </button>

      <output aria-live="polite" className="w-10 text-center text-sm font-semibold text-gray-800">
        {value}
      </output>

      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={disabled || value >= max}
        aria-label="Tăng số lượng"
        className={`${buttonClass} rounded-r-full`}
      >
        <PlusIcon className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
};

export default QuantityInput;
