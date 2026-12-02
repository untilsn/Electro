import type { ComponentProps } from "react";

import { Input } from "@/components/ui/input";

interface MoneyInputProps extends Omit<ComponentProps<"input">, "value" | "onChange" | "type"> {
  /** Chuỗi chỉ gồm chữ số, vd "29990000" */
  value: string;
  onValueChange: (digits: string) => void;
}

const format = (digits: string) => (digits ? Number(digits).toLocaleString("vi-VN") : "");

/** Ô nhập số tiền có dấu chấm ngăn cách hàng nghìn (giá trị thật vẫn là chuỗi số) */
export default function MoneyInput({ value, onValueChange, className, ...props }: MoneyInputProps) {
  return (
    <div className="relative">
      <Input
        {...props}
        inputMode="numeric"
        value={format(value)}
        onChange={(event) => onValueChange(event.target.value.replace(/\D/g, "").slice(0, 10))}
        className={className ? `pr-9 ${className}` : "pr-9"}
      />
      <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-sm text-muted-foreground">
        ₫
      </span>
    </div>
  );
}
