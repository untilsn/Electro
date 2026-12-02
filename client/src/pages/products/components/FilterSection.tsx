import { useId, useState, type ReactNode } from "react";
import { CaretDownIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

interface FilterSectionProps {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  /** Tiêu đề nhỏ hơn cho từng thông số bên trong khối "Thông số kỹ thuật" */
  small?: boolean;
}

/** Một khối trong sidebar, bấm tiêu đề để thu gọn / mở rộng */
const FilterSection = ({ title, children, defaultOpen = true, small = false }: FilterSectionProps) => {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <section className={cn(!small && "border-b border-border py-5 last:border-b-0")}>
      <h3 className="m-0">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls={contentId}
          className={cn(
            "flex w-full items-center justify-between gap-2 text-left text-gray-800 outline-none focus-visible:text-primary",
            small ? "py-2 text-sm font-medium" : "text-base font-semibold",
          )}
        >
          {title}
          <CaretDownIcon
            aria-hidden="true"
            className={cn("size-4 shrink-0 text-gray-500 transition-transform", open && "rotate-180")}
          />
        </button>
      </h3>

      <div id={contentId} hidden={!open} className={cn(small ? "pb-2" : "pt-3")}>
        {children}
      </div>
    </section>
  );
};

export default FilterSection;
