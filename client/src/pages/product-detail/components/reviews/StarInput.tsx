import { useState } from "react";
import { StarIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

interface StarInputProps {
  value: number;
  onChange: (value: number) => void;
  name: string;
}

const LABELS = ["", "Rất tệ", "Tệ", "Bình thường", "Tốt", "Rất tốt"];

/** Chọn số sao 1–5 (radio thật: dùng được bằng phím mũi tên) */
const StarInput = ({ value, onChange, name }: StarInputProps) => {
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="sr-only">Số sao</legend>
      <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((star) => (
          <label key={star} onMouseEnter={() => setHover(star)} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={star}
              checked={value === star}
              onChange={() => onChange(star)}
              aria-label={`${star} sao`}
              className="peer sr-only"
            />
            <StarIcon
              className={cn(
                "size-7 transition-colors peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/50",
                star <= shown ? "text-primary" : "text-gray-400",
              )}
              weight="fill"
              aria-hidden="true"
            />
          </label>
        ))}
        <span className="ml-2 text-sm font-light text-gray-600" aria-live="polite">
          {LABELS[shown]}
        </span>
      </div>
    </fieldset>
  );
};

export default StarInput;
