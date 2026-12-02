import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { CircleNotch, PencilSimple } from "@phosphor-icons/react";

import UserAvatar from "@/components/common/UserAvatar";
import { Button } from "@/components/ui/button";
import { useUploadAvatar } from "@/hooks/useProfile";

const MAX_SIZE = 2 * 1024 * 1024; // 2MB, khớp với server
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface AvatarUploaderProps {
  name: string;
  avatar: string | null;
}

/**
 * Chọn ảnh -> xem trước ngay trên avatar -> bấm "Lưu ảnh" mới upload lên server.
 * Kiểm tra loại file + dung lượng ngay ở client để báo lỗi tức thì (server vẫn kiểm tra lại).
 */
const AvatarUploader = ({ name, avatar }: AvatarUploaderProps) => {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const { mutate: uploadAvatar, isPending } = useUploadAvatar();

  // Giải phóng URL tạm của ảnh xem trước khi đổi ảnh khác / hủy / rời trang
  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  const clearSelection = () => {
    setFile(null);
    setPreviewUrl(null);
    setError("");
  };

  const handlePick = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0];
    event.target.value = ""; // cho phép chọn lại đúng file vừa chọn
    if (!picked) return;

    if (!ACCEPTED_TYPES.includes(picked.type)) {
      setError("Chỉ chấp nhận ảnh JPG, PNG hoặc WebP.");
      return;
    }
    if (picked.size > MAX_SIZE) {
      setError("Ảnh không được vượt quá 2MB.");
      return;
    }

    setError("");
    setFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));
  };

  const handleSave = () => {
    if (!file) return;
    uploadAvatar(file, { onSuccess: clearSelection });
  };

  return (
    <div className="flex items-center gap-5">
      <div className="relative shrink-0">
        <UserAvatar src={previewUrl ?? avatar} name={name} className="size-24 text-3xl" />

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isPending}
          aria-label="Đổi ảnh đại diện"
          className="absolute right-0 bottom-0 flex size-8 items-center justify-center rounded-full border border-border bg-white text-gray-700 shadow-sm transition-colors outline-none hover:text-primary-dark focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
        >
          <PencilSimple className="size-4" aria-hidden="true" />
        </button>

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          onChange={handlePick}
          className="sr-only"
          tabIndex={-1}
        />
      </div>

      <div className="min-w-0 space-y-2">
        {file ? (
          <>
            <p className="truncate text-sm text-gray-700">{file.name}</p>
            <div className="flex gap-2">
              <Button type="button" size="sm" onClick={handleSave} disabled={isPending}>
                {isPending && <CircleNotch className="animate-spin" aria-hidden="true" />}
                Lưu ảnh
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={clearSelection}
                disabled={isPending}
              >
                Hủy
              </Button>
            </div>
          </>
        ) : (
          <p className="text-sm text-gray-500">JPG, PNG hoặc WebP, tối đa 2MB.</p>
        )}

        {error && (
          <p role="alert" className="text-xs text-danger-hover">
            {error}
          </p>
        )}
      </div>
    </div>
  );
};

export default AvatarUploader;
