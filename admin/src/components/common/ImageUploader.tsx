import { useRef, useState, type DragEvent } from "react";
import { ArrowCounterClockwise, ImageSquare, Trash, UploadSimple } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const IMAGE_MAX_BYTES = 2 * 1024 * 1024; // khớp giới hạn 2MB của server
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

export interface PickedImage {
  file: File;
  /** data URL để xem trước */
  preview: string;
}

interface ImageUploaderProps {
  /** Ảnh hiện có trên server (khi sửa) */
  currentUrl?: string | null;
  picked: PickedImage | null;
  /** Đã bấm xóa ảnh hiện có (sẽ gửi image: null khi lưu) */
  removed?: boolean;
  onPick: (image: PickedImage) => void;
  onClearPicked: () => void;
  /** Bỏ trống = không cho xóa ảnh hiện có (chỉ đổi ảnh), vd thumbnail bài viết luôn bắt buộc */
  onRemoveCurrent?: () => void;
  onUndoRemove?: () => void;
  disabled?: boolean;
  /** Tỉ lệ khung ảnh, mặc định vuông */
  aspectClassName?: string;
  alt?: string;
}

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

/** Chọn / kéo thả ảnh đại diện: kiểm tra định dạng + dung lượng ngay ở trình duyệt */
export default function ImageUploader({
  currentUrl,
  picked,
  removed = false,
  onPick,
  onClearPicked,
  onRemoveCurrent,
  onUndoRemove,
  disabled,
  aspectClassName = "aspect-square",
  alt = "Ảnh đại diện danh mục",
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();
  const [dragging, setDragging] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) {
      setError("Chỉ chấp nhận ảnh JPG, PNG hoặc WebP.");
      return;
    }
    if (file.size > IMAGE_MAX_BYTES) {
      setError("Ảnh không được vượt quá 2MB.");
      return;
    }
    setError(undefined);
    try {
      onPick({ file, preview: await readAsDataUrl(file) });
    } catch {
      setError("Không đọc được tệp ảnh, vui lòng chọn ảnh khác.");
    }
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (!disabled) void handleFile(event.dataTransfer.files[0]);
  };

  const shownUrl = picked?.preview ?? (removed ? null : currentUrl) ?? null;

  return (
    <div className="space-y-3">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "relative flex w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed bg-muted/40 transition-colors",
          aspectClassName,
          dragging ? "border-primary bg-primary/10" : "border-input",
        )}
      >
        {shownUrl ? (
          <img src={shownUrl} alt={alt} className="size-full object-cover" />
        ) : (
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="flex size-full flex-col items-center justify-center gap-2 p-6 text-center text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:ring-inset"
          >
            <ImageSquare className="size-10" weight="duotone" />
            <span className="text-sm font-medium">Kéo thả hoặc bấm để chọn ảnh</span>
            <span className="text-xs">JPG, PNG, WebP · tối đa 2MB</span>
          </button>
        )}

        {picked && (
          <span className="absolute top-3 left-3 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">
            Ảnh mới
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED.join(",")}
        hidden
        onChange={(event) => {
          void handleFile(event.target.files?.[0]);
          event.target.value = ""; // cho phép chọn lại đúng tệp vừa bỏ
        }}
      />

      <div className="flex flex-wrap gap-2">
        {shownUrl && (
          <Button
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
          >
            <UploadSimple />
            Đổi ảnh
          </Button>
        )}

        {picked ? (
          <Button variant="ghost" size="sm" disabled={disabled} onClick={onClearPicked}>
            <ArrowCounterClockwise />
            Bỏ ảnh mới
          </Button>
        ) : removed && onUndoRemove ? (
          <Button variant="ghost" size="sm" disabled={disabled} onClick={onUndoRemove}>
            <ArrowCounterClockwise />
            Giữ lại ảnh cũ
          </Button>
        ) : (
          currentUrl &&
          onRemoveCurrent && (
            <Button
              variant="ghost"
              size="sm"
              disabled={disabled}
              onClick={onRemoveCurrent}
              className="text-danger hover:bg-danger/10 hover:text-danger"
            >
              <Trash />
              Xóa ảnh
            </Button>
          )
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
