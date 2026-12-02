import { useState, type ImgHTMLAttributes } from "react";
import { DeviceMobile, type Icon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

interface ImageWithFallbackProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src?: string | null;
  /** Class thêm riêng cho khung dự phòng (ghi đè class của ảnh, ví dụ `p-0`) */
  fallbackClassName?: string;
  iconClassName?: string;
  /** Icon của khung dự phòng, mặc định là điện thoại (dành cho ảnh sản phẩm) */
  fallbackIcon?: Icon;
  /** Ảnh phụ (ví dụ ảnh hover): lỗi/thiếu thì không render gì thay vì hiện khung dự phòng */
  hideOnError?: boolean;
}

/** Ảnh có khung dự phòng (icon điện thoại) khi thiếu `src` hoặc ảnh tải lỗi */
const ImageWithFallback = ({
  src,
  alt = "",
  className,
  fallbackClassName,
  iconClassName,
  fallbackIcon: FallbackIcon = DeviceMobile,
  hideOnError = false,
  ...props
}: ImageWithFallbackProps) => {
  // Lưu đúng src bị lỗi (không phải boolean) => đổi src thì tự thử lại
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    if (hideOnError) return null;

    return (
      <div
        aria-hidden="true"
        className={cn(
          "flex items-center justify-center bg-gray-100 text-gray-400",
          className,
          fallbackClassName,
        )}
      >
        <FallbackIcon weight="fill" className={cn("size-16", iconClassName)} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailedSrc(src)}
      className={className}
      {...props}
    />
  );
};

export default ImageWithFallback;
