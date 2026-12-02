import { useSyncExternalStore } from "react";
import { ArrowUp } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

/** Cuộn xuống quá ngưỡng này (px) thì nút mới hiện */
const SHOW_AFTER = 400;

// Nguồn dữ liệu nằm ngoài React (vị trí cuộn) => dùng useSyncExternalStore, cùng cách với useCountdown
const subscribe = (onChange: () => void) => {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
};
const getSnapshot = () => window.scrollY > SHOW_AFTER;
const getServerSnapshot = () => false;

interface ScrollToTopButtonProps {
  className?: string;
}

/** Nút nổi góc phải dưới: hiện khi đã cuộn xuống, bấm để cuộn mượt về đầu trang */
const ScrollToTopButton = ({ className }: ScrollToTopButtonProps) => {
  const visible = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const handleClick = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Lên đầu trang"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={cn(
        "fixed right-4 bottom-4 z-40 flex size-11 items-center justify-center rounded-full border border-gray-500 bg-transparent text-gray-800 transition-all duration-300 outline-none hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:right-6 sm:bottom-6",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
        className,
      )}
    >
      <ArrowUp className="size-5" aria-hidden="true" />
    </button>
  );
};

export default ScrollToTopButton;
