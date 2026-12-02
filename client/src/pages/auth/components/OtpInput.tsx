import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";

import { cn } from "@/lib/utils";
import { OTP_LENGTH } from "@/utils/otp";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  /** Id của phần tử mô tả lỗi (cho trình đọc màn hình) */
  describedBy?: string;
}

/**
 * Ô nhập OTP 6 số: tự nhảy sang ô kế tiếp, Backspace lùi lại, hỗ trợ dán cả mã và mũi tên trái/phải.
 * `value` luôn là chuỗi chỉ gồm chữ số (tối đa OTP_LENGTH ký tự).
 */
const OtpInput = ({
  value,
  onChange,
  invalid = false,
  disabled = false,
  autoFocus = false,
  describedBy,
}: OtpInputProps) => {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: OTP_LENGTH }, (_, i) => value[i] ?? "");

  const focusAt = (index: number) => {
    const target = inputs.current[Math.min(Math.max(index, 0), OTP_LENGTH - 1)];
    target?.focus();
    target?.select();
  };

  /** Ghi `chars` bắt đầu từ ô `index`, giữ nguyên các ô trước đó */
  const writeFrom = (index: number, chars: string) => {
    const next = (value.slice(0, index) + chars).slice(0, OTP_LENGTH);
    onChange(next);
    focusAt(index + chars.length);
  };

  const handleChange = (index: number, raw: string) => {
    const chars = raw.replace(/\D/g, "");
    if (!chars) return;
    // Từ 3 chữ số trở lên = tự điền OTP (autofill) -> ghi cả mã; còn lại chỉ lấy ký tự mới gõ
    writeFrom(index, chars.length > 2 ? chars : chars.slice(-1));
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "Backspace":
        event.preventDefault();
        if (digits[index]) {
          onChange(value.slice(0, index) + value.slice(index + 1));
        } else if (index > 0) {
          onChange(value.slice(0, index - 1) + value.slice(index));
          focusAt(index - 1);
        }
        break;
      case "ArrowLeft":
        event.preventDefault();
        focusAt(index - 1);
        break;
      case "ArrowRight":
        event.preventDefault();
        focusAt(index + 1);
        break;
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    event.preventDefault();
    onChange(pasted);
    focusAt(pasted.length);
  };

  return (
    <div role="group" aria-label="Mã OTP" className="flex justify-between gap-2 sm:gap-2.5">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="\d*"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={index === 0 ? OTP_LENGTH : 1}
          autoFocus={autoFocus && index === 0}
          disabled={disabled}
          value={digit}
          aria-label={`Chữ số thứ ${index + 1}`}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          onChange={(e) => handleChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          className={cn(
            "h-12 w-full min-w-0 rounded-full border bg-white text-center text-lg font-semibold text-gray-900 transition-all outline-none disabled:opacity-50",
            "focus:ring-[3px]",
            invalid
              ? "border-danger focus:border-danger focus:ring-danger/20"
              : "border-gray-400 hover:border-gray-500 focus:border-primary-hover focus:ring-primary/25",
          )}
        />
      ))}
    </div>
  );
};

export default OtpInput;
