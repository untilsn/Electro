import { useState } from "react";
import { ArrowLeft, ArrowRight, Plus, Star, Trash } from "@phosphor-icons/react";

import ImageThumb from "@/components/common/ImageThumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_IMAGES } from "@/constants/productConstant";
import { isHttpUrl } from "@/utils/product";

interface ImagesFieldProps {
  value: string[];
  onChange: (value: string[]) => void;
  error?: string;
}

const tileButton =
  "flex size-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition-colors outline-none hover:bg-black/80 focus-visible:ring-[3px] focus-visible:ring-white/50 disabled:opacity-30";

/**
 * Quản lý tối đa 5 ảnh bằng đường dẫn (server lưu URL). Ảnh đầu tiên là ảnh đại diện;
 * có thể đổi ảnh đại diện, đổi thứ tự và xóa.
 */
export default function ImagesField({ value, onChange, error }: ImagesFieldProps) {
  const [draft, setDraft] = useState("");
  const [draftError, setDraftError] = useState("");

  const add = () => {
    const url = draft.trim();
    if (!url) return;
    if (!isHttpUrl(url))
      return setDraftError("Đường dẫn ảnh phải bắt đầu bằng http:// hoặc https://");
    if (value.includes(url)) return setDraftError("Ảnh này đã có trong danh sách");
    if (value.length >= MAX_IMAGES) return setDraftError(`Chỉ được tối đa ${MAX_IMAGES} ảnh`);

    onChange([...value, url]);
    setDraft("");
    setDraftError("");
  };

  const move = (from: number, to: number) => {
    const next = [...value];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  const message = draftError || error;

  return (
    <div className="space-y-4">
      {value.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {value.map((url, index) => (
            <li
              key={url}
              className="group relative aspect-square overflow-hidden rounded-2xl border border-border bg-muted"
            >
              <ImageThumb src={url} alt={`Ảnh ${index + 1}`} className="size-full" />

              {index === 0 && (
                <span className="absolute top-2 left-2 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground">
                  Ảnh đại diện
                </span>
              )}

              <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-linear-to-t from-black/70 to-transparent p-2 pt-8 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                {index > 0 && (
                  <button
                    type="button"
                    className={tileButton}
                    onClick={() => move(index, 0)}
                    aria-label="Đặt làm ảnh đại diện"
                    title="Đặt làm ảnh đại diện"
                  >
                    <Star className="size-4" weight="fill" />
                  </button>
                )}
                <button
                  type="button"
                  className={tileButton}
                  disabled={index === 0}
                  onClick={() => move(index, index - 1)}
                  aria-label="Dịch sang trái"
                >
                  <ArrowLeft className="size-4" />
                </button>
                <button
                  type="button"
                  className={tileButton}
                  disabled={index === value.length - 1}
                  onClick={() => move(index, index + 1)}
                  aria-label="Dịch sang phải"
                >
                  <ArrowRight className="size-4" />
                </button>
                <button
                  type="button"
                  className={`${tileButton} hover:bg-danger!`}
                  onClick={() => onChange(value.filter((_, i) => i !== index))}
                  aria-label="Xóa ảnh"
                >
                  <Trash className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-3">
        <Input
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            setDraftError("");
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              add();
            }
          }}
          placeholder="Dán đường dẫn ảnh (https://...)"
          aria-label="Đường dẫn ảnh"
          aria-invalid={message ? true : undefined}
          disabled={value.length >= MAX_IMAGES}
        />
        <Button
          variant="outline"
          onClick={add}
          disabled={!draft.trim() || value.length >= MAX_IMAGES}
        >
          <Plus weight="bold" />
          Thêm ảnh
        </Button>
      </div>

      <div className="flex items-start justify-between gap-3 text-xs">
        {message ? (
          <p role="alert" className="text-danger">
            {message}
          </p>
        ) : (
          <p className="text-muted-foreground">
            Ảnh đầu tiên là ảnh đại diện hiển thị ở danh sách. Di chuột lên ảnh để đổi thứ tự hoặc
            xóa.
          </p>
        )}
        <span className="shrink-0 text-muted-foreground tabular-nums">
          {value.length}/{MAX_IMAGES}
        </span>
      </div>
    </div>
  );
}
