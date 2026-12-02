import { useId, useState, type ComponentProps } from "react";
import { Eye, EyeSlash, type Icon } from "@phosphor-icons/react";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface AuthFieldProps extends Omit<ComponentProps<"input">, "id"> {
  label: string;
  /** Icon bên trái ô nhập */
  icon: Icon;
  error?: string;
}

/**
 * Ô nhập: nhãn + icon + (nút ẩn/hiện nếu là mật khẩu) + thông báo lỗi.
 * Viền/focus nằm ở khung ngoài (focus-within) nên icon và nút mắt nằm gọn trong cùng một ô.
 * Dùng được với `register()` của react-hook-form.
 *
 * Khung luôn cao cố định `h-11` nên ô mật khẩu (có nút con mắt) không bao giờ cao hơn ô khác.
 */
const AuthField = ({
  label,
  icon: LeadingIcon,
  error,
  type = "text",
  className,
  ...props
}: AuthFieldProps) => {
  const id = useId();
  const errorId = `${id}-error`;
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="w-full space-y-1">
      <Label htmlFor={id} className="mb-1 block text-sm font-medium text-gray-700">
        {label}
      </Label>

      <div
        className={cn(
          "relative flex h-11 items-center rounded-full border bg-white px-5 transition-all",
          "focus-within:ring-[3px]",
          error
            ? "border-danger focus-within:border-danger focus-within:ring-danger/20"
            : "border-gray-400 hover:border-gray-500 focus-within:border-primary-hover focus-within:ring-primary/25",
        )}
      >
        <LeadingIcon aria-hidden="true" className="mr-3 size-4.5 shrink-0 text-gray-500" />

        <input
          id={id}
          type={isPassword && visible ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            "w-full min-w-0 bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-500/70",
            className,
          )}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            aria-pressed={visible}
            className="-mr-2 ml-2 flex size-8 shrink-0 items-center justify-center rounded-full text-gray-500 transition-colors outline-none hover:text-gray-800 focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {visible ? <EyeSlash className="size-4.5" /> : <Eye className="size-4.5" />}
          </button>
        )}
      </div>

      <p id={errorId} role="alert" className="min-h-4.5 text-xs leading-[18px] text-danger-hover">
        {error}
      </p>
    </div>
  );
};

export default AuthField;
