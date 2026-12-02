import { useId, useState, type ComponentProps } from "react";
import { Eye, EyeSlash, type Icon } from "@phosphor-icons/react";

import Field from "@/components/common/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface FormFieldProps extends Omit<ComponentProps<"input">, "id"> {
  label: string;
  /** Icon bên trái ô nhập */
  icon?: Icon;
  error?: string;
}

/**
 * Ô nhập có icon dẫn đầu và nút ẩn/hiện mật khẩu, dựng từ <Field> + <Input> dùng chung.
 * Dùng được với `register()` của react-hook-form.
 */
export default function FormField({
  label,
  icon: LeadingIcon,
  error,
  type = "text",
  className,
  ...props
}: FormFieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <Field label={label} htmlFor={id} error={error} className="mb-4">
      <div className="relative">
        {LeadingIcon && (
          <LeadingIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
          />
        )}

        <Input
          id={id}
          type={isPassword && visible ? "text" : type}
          aria-invalid={error ? true : undefined}
          className={cn(LeadingIcon && "pl-12", isPassword && "pr-12", className)}
          {...props}
        />

        {isPassword && (
          <Button
            variant="ghost"
            size="icon-xs"
            className="absolute top-1/2 right-2.5 -translate-y-1/2"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            aria-pressed={visible}
          >
            {visible ? <EyeSlash className="size-5" /> : <Eye className="size-5" />}
          </Button>
        )}
      </div>
    </Field>
  );
}
