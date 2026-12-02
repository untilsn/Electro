import type { ReactNode } from "react";
import { ArrowRight, CircleNotch } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";

interface AuthSubmitButtonProps {
  children: ReactNode;
  loading?: boolean;
  /** Khóa nút khi chưa đủ điều kiện gửi (vd chưa nhập đủ OTP) */
  disabled?: boolean;
  /** Ẩn mũi tên ở cuối nút */
  hideArrow?: boolean;
}

/** Nút gửi form, nền tối, chữ in hoa; hiện spinner và khóa nút khi đang gửi */
const AuthSubmitButton = ({
  children,
  loading = false,
  disabled = false,
  hideArrow = false,
}: AuthSubmitButtonProps) => (
  <Button
    type="submit"
    size="xl"
    disabled={loading || disabled}
    aria-busy={loading}
    className="h-11 w-full rounded-full bg-gray-900 text-xs font-semibold tracking-wide text-white uppercase hover:bg-gray-800"
  >
    {children}
    {loading ? (
      <CircleNotch className="animate-spin" aria-hidden="true" />
    ) : (
      !hideArrow && <ArrowRight aria-hidden="true" />
    )}
  </Button>
);

export default AuthSubmitButton;
