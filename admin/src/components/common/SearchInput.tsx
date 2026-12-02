import { useEffect, useState } from "react";
import { MagnifyingGlass, X } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface SearchInputProps {
  /** Từ khóa đang áp dụng (thường lấy từ URL) */
  value: string;
  /** Gọi sau khi ngừng gõ `delay` ms hoặc khi bấm nút xóa */
  onSearch: (keyword: string) => void;
  placeholder?: string;
  "aria-label"?: string;
  delay?: number;
  className?: string;
}

/**
 * Ô tìm kiếm dùng chung: gõ tới đâu giữ ở state, ngừng gõ mới gọi `onSearch`
 * (tránh gọi API mỗi phím). Khi `value` bị đổi từ bên ngoài (vd "Xóa bộ lọc") ô tự cập nhật theo.
 */
export default function SearchInput({
  value,
  onSearch,
  placeholder = "Tìm kiếm...",
  "aria-label": ariaLabel = "Tìm kiếm",
  delay = 400,
  className,
}: SearchInputProps) {
  const [text, setText] = useState(value);
  const [syncedValue, setSyncedValue] = useState(value);

  // Đồng bộ khi giá trị bên ngoài đổi (không ghi đè lúc người dùng còn đang gõ)
  if (value !== syncedValue) {
    setSyncedValue(value);
    if (value.trim() !== text.trim()) setText(value);
  }

  useEffect(() => {
    if (text.trim() === value.trim()) return;
    const timer = setTimeout(() => onSearch(text.trim()), delay);
    return () => clearTimeout(timer);
  }, [text, value, delay, onSearch]);

  return (
    <div className={cn("relative min-w-60 flex-1", className)}>
      <MagnifyingGlass
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="pr-11 pl-12 [&::-webkit-search-cancel-button]:hidden"
      />
      {text && (
        <Button
          variant="ghost"
          size="icon-xs"
          className="absolute top-1/2 right-2.5 -translate-y-1/2"
          aria-label="Xóa từ khóa"
          onClick={() => {
            setText("");
            onSearch("");
          }}
        >
          <X className="size-4" />
        </Button>
      )}
    </div>
  );
}
