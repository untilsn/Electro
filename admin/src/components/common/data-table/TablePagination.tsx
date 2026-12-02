import { CaretDoubleLeft, CaretDoubleRight, CaretLeft, CaretRight } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { PAGE_SIZE_OPTIONS } from "@/constants/tableConstant";
import { formatNumber } from "@/utils/format";

interface TablePaginationProps {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  pageSizeOptions?: readonly number[];
  disabled?: boolean;
  /** Đơn vị đếm: "danh mục", "sản phẩm"... */
  unit?: string;
}

type PageItem = number | "gap-start" | "gap-end";

/** 1 … 5 [6] 7 … 20: luôn có trang đầu/cuối, quanh trang hiện tại 1 trang mỗi bên */
const buildPageItems = (page: number, totalPages: number): PageItem[] => {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);

  const items: PageItem[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);

  if (start > 2) items.push("gap-start");
  for (let p = start; p <= end; p++) items.push(p);
  if (end < totalPages - 1) items.push("gap-end");
  items.push(totalPages);
  return items;
};

export default function TablePagination({
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
  disabled = false,
  unit = "mục",
}: TablePaginationProps) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const last = Math.max(totalPages, 1);

  return (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-border/70 px-5 py-4 sm:flex-row">
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
        <p>
          Hiển thị{" "}
          <span className="font-medium text-foreground">
            {formatNumber(from)}–{formatNumber(to)}
          </span>{" "}
          trong {formatNumber(total)} {unit}
        </p>

        <div className="flex items-center gap-2">
          <Label htmlFor="page-size" className="font-normal text-muted-foreground">
            Mỗi trang
          </Label>
          <Select
            id="page-size"
            className="h-9 w-28 text-[13px]"
            value={String(pageSize)}
            disabled={disabled}
            onValueChange={(value) => onPageSizeChange(Number(value))}
            options={pageSizeOptions.map((size) => ({
              value: String(size),
              label: `${size} dòng`,
            }))}
            aria-label="Số dòng mỗi trang"
          />
        </div>
      </div>

      <nav
        aria-label="Phân trang"
        className="flex max-w-full flex-wrap items-center justify-center gap-1"
      >
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Trang đầu"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(1)}
        >
          <CaretDoubleLeft className="size-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Trang trước"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <CaretLeft className="size-4" />
        </Button>

        {buildPageItems(page, last).map((item) =>
          typeof item === "number" ? (
            <Button
              key={item}
              variant={item === page ? "default" : "ghost"}
              size="icon-sm"
              aria-label={`Trang ${item}`}
              aria-current={item === page ? "page" : undefined}
              disabled={disabled}
              onClick={() => onPageChange(item)}
              className="hidden w-auto min-w-9 px-2 sm:inline-flex"
            >
              {item}
            </Button>
          ) : (
            <span
              key={item}
              aria-hidden="true"
              className="hidden px-1 text-muted-foreground sm:block"
            >
              …
            </span>
          ),
        )}

        <span className="px-3 text-sm text-muted-foreground sm:hidden">
          {page} / {last}
        </span>

        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Trang sau"
          disabled={disabled || page >= last}
          onClick={() => onPageChange(page + 1)}
        >
          <CaretRight className="size-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Trang cuối"
          disabled={disabled || page >= last}
          onClick={() => onPageChange(last)}
        >
          <CaretDoubleRight className="size-4" />
        </Button>
      </nav>
    </div>
  );
}
