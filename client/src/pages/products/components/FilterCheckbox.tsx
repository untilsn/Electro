import { useId, type ReactNode } from "react";
import { CheckIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

interface FilterCheckboxProps {
  label: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Số sản phẩm, hiện thành nhãn xám bên phải */
  count?: number;
  disabled?: boolean;
  className?: string;
}

/** Ô tích của bộ lọc: hộp vuông + tên + số lượng (checkbox thật, dùng được bằng bàn phím và trình đọc màn hình) */
const FilterCheckbox = ({ label, checked, onChange, count, disabled, className }: FilterCheckboxProps) => {
  const id = useId();

  return (
    <label
      htmlFor={id}
      className={cn(
        "group flex cursor-pointer items-center gap-3 py-1.5 text-sm text-gray-800",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />

      <span
        aria-hidden="true"
        className="flex size-4 shrink-0 items-center justify-center border border-gray-400 bg-white transition-colors group-hover:border-primary peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/50 [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100"
      >
        <CheckIcon className="size-3 text-primary-foreground" weight="bold" />
      </span>

      <span className="min-w-0 flex-1 truncate font-light group-hover:text-primary peer-checked:font-medium">
        {label}
      </span>

      {count !== undefined && (
        <span className="min-w-8 bg-gray-200 px-2 py-0.5 text-center text-xs font-light text-gray-600">
          {count}
        </span>
      )}
    </label>
  );
};

export default FilterCheckbox;
