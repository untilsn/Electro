import { useState } from "react";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";

import ImageWithFallback from "@/components/common/ImageWithFallback";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  images: string[];
  alt: string;
  /** Ảnh của phiên bản đang chọn (nếu có): tự chuyển sang ảnh này khi đổi phiên bản */
  variantImage?: string | null;
  discountPercent: number;
  isHot: boolean;
}

/** Ảnh lớn + dải ảnh nhỏ (1–5 ảnh sản phẩm, thêm ảnh riêng của phiên bản nếu có) */
const ProductGallery = ({ images, alt, variantImage, discountPercent, isHot }: ProductGalleryProps) => {
  // Ảnh người dùng bấm chọn; đổi phiên bản (đổi variantImage) thì bỏ lựa chọn này để theo ảnh của phiên bản
  const [picked, setPicked] = useState<string | null>(null);
  const [previousVariantImage, setPreviousVariantImage] = useState(variantImage);
  if (variantImage !== previousVariantImage) {
    setPreviousVariantImage(variantImage);
    setPicked(null);
  }

  const active =
    (picked && images.includes(picked) ? picked : null) ??
    (variantImage && images.includes(variantImage) ? variantImage : null) ??
    images[0] ??
    null;
  const activeIndex = active ? images.indexOf(active) : -1;

  const go = (step: number) => {
    if (images.length < 2) return;
    setPicked(images[(activeIndex + step + images.length) % images.length]);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="group relative aspect-square overflow-hidden border border-border bg-white">
        <ImageWithFallback
          key={active ?? "empty"}
          src={active}
          alt={alt}
          loading="eager"
          className="size-full animate-in object-contain p-6 duration-300 fade-in-0"
        />

        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {discountPercent > 0 && (
            <Badge className="border-transparent bg-destructive px-2.5 py-1 text-xs font-semibold text-white">
              -{discountPercent}%
            </Badge>
          )}
          {isHot && <Badge className="px-2.5 py-1 text-xs font-semibold">Hot</Badge>}
        </div>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Ảnh trước"
              className="absolute top-1/2 left-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-800 opacity-0 shadow-md transition-opacity group-hover:opacity-100 hover:bg-primary focus-visible:opacity-100"
            >
              <CaretLeftIcon className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Ảnh sau"
              className="absolute top-1/2 right-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-800 opacity-0 shadow-md transition-opacity group-hover:opacity-100 hover:bg-primary focus-visible:opacity-100"
            >
              <CaretRightIcon className="size-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto pb-1" aria-label="Ảnh sản phẩm">
          {images.map((image, index) => (
            <li key={image} className="shrink-0">
              <button
                type="button"
                onClick={() => setPicked(image)}
                aria-label={`Xem ảnh ${index + 1}`}
                aria-current={image === active}
                className={cn(
                  "block size-16 overflow-hidden border bg-white transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:size-20",
                  image === active ? "border-primary" : "border-border hover:border-gray-400",
                )}
              >
                <ImageWithFallback
                  src={image}
                  alt=""
                  className="size-full object-contain p-1"
                  iconClassName="size-6"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ProductGallery;
