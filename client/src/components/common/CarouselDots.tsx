import { useCallback, useSyncExternalStore } from "react";

import type { CarouselApi } from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

interface CarouselDotsProps {
  api: CarouselApi;
  className?: string;
}

/** Chỉ báo trang của carousel: số thanh = số "trang" (nhóm slide) hiện tại */
const CarouselDots = ({ api, className }: CarouselDotsProps) => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!api) return () => {};

      api.on("select", onChange).on("reInit", onChange);
      return () => {
        api.off("select", onChange).off("reInit", onChange);
      };
    },
    [api],
  );

  const count = useSyncExternalStore(
    subscribe,
    () => api?.scrollSnapList().length ?? 0,
    () => 0,
  );
  const selected = useSyncExternalStore(
    subscribe,
    () => api?.selectedScrollSnap() ?? 0,
    () => 0,
  );

  if (count <= 1) return null;

  return (
    <div className={cn("flex items-center justify-center gap-2", className)}>
      {Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          type="button"
          aria-label={`Đến trang ${index + 1}`}
          aria-current={index === selected}
          onClick={() => api?.scrollTo(index)}
          className={cn(
            "relative h-1 transition-all duration-300 before:absolute before:inset-x-0 before:-inset-y-3",
            index === selected ? "w-10 bg-primary" : "w-6 bg-gray-400 hover:bg-gray-500",
          )}
        />
      ))}
    </div>
  );
};

export default CarouselDots;
