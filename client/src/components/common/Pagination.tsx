import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";
import { getPageItems } from "@/utils/pagination";

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

const Pagination = ({ page, totalPages, onChange }: PaginationProps) => {
  if (totalPages <= 1) return null;

  const itemClass = "flex h-9 min-w-9 items-center justify-center px-2 text-sm transition-colors";

  return (
    <nav aria-label="Phân trang" className="flex flex-wrap items-center justify-center gap-1">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className={cn(itemClass, "gap-1.5 text-gray-800 hover:text-primary-dark disabled:pointer-events-none disabled:opacity-40")}
      >
        <ArrowLeftIcon className="size-4" aria-hidden="true" />
        Trước
      </button>

      {getPageItems(page, totalPages).map((item, index) =>
        item === "…" ? (
          <span key={`gap-${index}`} className={cn(itemClass, "text-gray-500")} aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-label={`Trang ${item}`}
            aria-current={item === page ? "page" : undefined}
            onClick={() => onChange(item)}
            className={cn(
              itemClass,
              item === page
                ? "border border-primary bg-primary font-semibold text-primary-foreground"
                : "text-gray-800 hover:text-primary-dark",
            )}
          >
            {item}
          </button>
        ),
      )}

      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className={cn(itemClass, "gap-1.5 text-gray-800 hover:text-primary-dark disabled:pointer-events-none disabled:opacity-40")}
      >
        Sau
        <ArrowRightIcon className="size-4" aria-hidden="true" />
      </button>
    </nav>
  );
};

export default Pagination;
