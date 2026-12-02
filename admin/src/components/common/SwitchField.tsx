import { useId, type ReactNode } from "react";

import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

interface SwitchFieldProps {
  title: string;
  description?: ReactNode;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  /** `card`: có viền, dùng trong các nhóm công tắc · `plain`: không viền */
  variant?: "plain" | "card";
  className?: string;
}

/** Một hàng "tiêu đề + mô tả + công tắc" dùng chung cho mọi form / trang trạng thái */
export default function SwitchField({
  title,
  description,
  checked,
  onCheckedChange,
  disabled,
  variant = "plain",
  className,
}: SwitchFieldProps) {
  const id = useId();

  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4",
        variant === "card" && "items-center rounded-xl border border-border px-4 py-3",
        className,
      )}
    >
      <div className="min-w-0 space-y-0.5">
        <Label htmlFor={id} className="block cursor-pointer leading-snug">
          {title}
        </Label>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      <Switch id={id} checked={checked} disabled={disabled} onCheckedChange={onCheckedChange} />
    </div>
  );
}
