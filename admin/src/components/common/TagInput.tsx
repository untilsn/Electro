import { useState, type KeyboardEvent } from "react";
import { X } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

interface TagInputProps {
  id?: string;
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  invalid?: boolean;
  disabled?: boolean;
  maxLength?: number;
  "aria-label"?: string;
}

/** Ô nhập nhiều giá trị dạng thẻ: Enter hoặc dấu phẩy để thêm, Backspace để xóa thẻ cuối */
export default function TagInput({
  id,
  value,
  onChange,
  placeholder = "Nhập rồi nhấn Enter",
  invalid,
  disabled,
  maxLength = 50,
  "aria-label": ariaLabel,
}: TagInputProps) {
  const [draft, setDraft] = useState("");

  const commit = (raw: string) => {
    const parts = raw
      .split(/[,\n]/)
      .map((part) => part.trim().slice(0, maxLength))
      .filter(Boolean);
    if (parts.length === 0) return;

    const next = [...value];
    for (const part of parts) {
      if (!next.some((item) => item.toLowerCase() === part.toLowerCase())) next.push(part);
    }
    onChange(next);
    setDraft("");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      commit(draft);
    } else if (event.key === "Backspace" && draft === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div
      className={cn(
        "flex min-h-11 flex-wrap items-center gap-1.5 rounded-xl border bg-transparent px-2.5 py-2 transition-all focus-within:ring-[3px]",
        invalid
          ? "border-danger focus-within:ring-danger/20"
          : "border-input focus-within:border-primary focus-within:ring-primary/25",
        disabled && "pointer-events-none opacity-50",
      )}
    >
      {value.map((item) => (
        <span
          key={item}
          className="inline-flex items-center gap-1 rounded-lg bg-primary/15 py-1 pr-1 pl-2.5 text-xs font-medium text-primary"
        >
          {item}
          <button
            type="button"
            aria-label={`Xóa lựa chọn ${item}`}
            onClick={() => onChange(value.filter((other) => other !== item))}
            className="flex size-4.5 items-center justify-center rounded-md outline-none hover:bg-primary/20 focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <X className="size-3" weight="bold" />
          </button>
        </span>
      ))}

      <input
        id={id}
        aria-label={ariaLabel}
        value={draft}
        disabled={disabled}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => commit(draft)}
        placeholder={value.length === 0 ? placeholder : "Thêm lựa chọn…"}
        className="h-6 min-w-32 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground/70"
      />
    </div>
  );
}
