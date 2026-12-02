import type { ReactNode } from "react";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FormFieldProps {
  label: string;
  /** id của ô nhập bên trong, để nhãn bấm vào là focus */
  htmlFor: string;
  error?: string;
  /** Ghi chú nhỏ bên dưới ô nhập (ẩn khi đang có lỗi) */
  hint?: string;
  className?: string;
  children: ReactNode;
}

/** Nhãn + ô nhập + thông báo lỗi, dùng chung cho các form trong trang tài khoản */
const FormField = ({ label, htmlFor, error, hint, className, children }: FormFieldProps) => (
  <div className={cn("space-y-1.5", className)}>
    <Label htmlFor={htmlFor} className="text-sm font-medium text-gray-700">
      {label}
    </Label>
    {children}
    {error ? (
      <p role="alert" className="text-xs text-danger-hover">
        {error}
      </p>
    ) : (
      hint && <p className="text-xs text-gray-500">{hint}</p>
    )}
  </div>
);

export default FormField;
