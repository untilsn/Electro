import { useState } from "react";
import { Image, type Icon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

interface ImageThumbProps {
  src?: string | null;
  alt?: string;
  /** Kích thước + bo góc, vd "size-12 rounded-xl" */
  className?: string;
  /** Icon hiện khi thiếu ảnh hoặc ảnh lỗi (mặc định: hình ảnh) */
  fallbackIcon?: Icon;
}

/** Ảnh vuông; thiếu ảnh hoặc ảnh lỗi thì hiện ô icon */
export default function ImageThumb({
  src,
  alt = "",
  className,
  fallbackIcon: FallbackIcon = Image,
}: ImageThumbProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center justify-center overflow-hidden bg-muted text-muted-foreground",
          className,
        )}
      >
        <FallbackIcon className="size-1/2" weight="duotone" />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={cn("shrink-0 bg-muted object-cover", className)}
    />
  );
}
