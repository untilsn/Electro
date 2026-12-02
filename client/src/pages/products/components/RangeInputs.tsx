import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";

interface RangeInputsProps {
  /** Giá trị đang áp dụng (chuỗi số hoặc rỗng) */
  min: string;
  max: string;
  minPlaceholder?: string;
  maxPlaceholder?: string;
  unit?: string;
  onApply: (min: string, max: string) => void;
}

/**
 * Ô "Từ – Đến" + nút Áp dụng. Giá trị đang gõ giữ ở state riêng, chỉ gửi lên URL khi bấm Áp dụng/Enter
 * (tránh gọi API sau mỗi phím). Cha dùng `key` để đặt lại khi bộ lọc đổi từ nơi khác (vd bấm xóa trên chip).
 */
const RangeInputs = ({ min, max, minPlaceholder, maxPlaceholder, unit, onApply }: RangeInputsProps) => {
  const [draft, setDraft] = useState({ min, max });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    let [from, to] = [draft.min.trim(), draft.max.trim()];
    // Gõ ngược (từ > đến) thì đổi chỗ cho người dùng
    if (from && to && Number(from) > Number(to)) [from, to] = [to, from];
    onApply(from, to);
  };

  const inputClass =
    "h-9 min-w-0 flex-1 border border-input bg-white px-2.5 text-sm text-gray-800 outline-none placeholder:text-gray-500 focus:border-primary";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <input
          type="number"
          inputMode="decimal"
          min={0}
          aria-label={`Từ${unit ? ` (${unit})` : ""}`}
          placeholder={minPlaceholder ?? "Từ"}
          value={draft.min}
          onChange={(event) => setDraft((d) => ({ ...d, min: event.target.value }))}
          className={inputClass}
        />
        <span aria-hidden="true" className="text-gray-500">
          –
        </span>
        <input
          type="number"
          inputMode="decimal"
          min={0}
          aria-label={`Đến${unit ? ` (${unit})` : ""}`}
          placeholder={maxPlaceholder ?? "Đến"}
          value={draft.max}
          onChange={(event) => setDraft((d) => ({ ...d, max: event.target.value }))}
          className={inputClass}
        />
      </div>
      <Button type="submit" size="sm" variant="outline" className="self-start">
        Áp dụng
      </Button>
    </form>
  );
};

export default RangeInputs;
