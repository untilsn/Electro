import { useState } from "react";

import { cn } from "@/lib/utils";

interface UserAvatarProps {
  src?: string | null;
  /** Dùng lấy chữ cái đầu khi chưa có ảnh hoặc ảnh tải lỗi */
  name: string;
  /** Kích thước + cỡ chữ của chữ cái, ví dụ "size-10 text-sm" */
  className?: string;
}

/** Avatar tròn; thiếu ảnh hoặc ảnh lỗi thì hiện chữ cái đầu của tên */
const UserAvatar = ({ src, name, className }: UserAvatarProps) => {
  // Lưu đúng src bị lỗi (không phải boolean) => đổi ảnh thì tự thử lại
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full bg-primary/20 font-semibold text-primary select-none",
          className,
        )}
      >
        {name.trim().charAt(0).toUpperCase() || "?"}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={cn("shrink-0 rounded-full object-cover", className)}
    />
  );
};

export default UserAvatar;
