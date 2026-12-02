import {
  CaretDownIcon,
  GridFourIcon,
  GridNineIcon,
  SlidersHorizontalIcon,
  SquaresFourIcon,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react";

import { cn } from "@/lib/utils";
import type { Pagination } from "@/types/shop";
import { SORT_OPTIONS, type SortValue } from "@/utils/shopParams";

import type { GridColumns } from "./ProductGrid";

const COLUMN_OPTIONS: ReadonlyArray<{ value: GridColumns; label: string; Icon: PhosphorIcon }> = [
  { value: 2, label: "2 cột", Icon: SquaresFourIcon },
  { value: 3, label: "3 cột", Icon: GridNineIcon },
  { value: 4, label: "4 cột", Icon: GridFourIcon },
];

interface ShopToolbarProps {
  pagination: Pagination | undefined;
  shownCount: number;
  sort: SortValue;
  onSortChange: (sort: SortValue) => void;
  columns: GridColumns;
  onColumnsChange: (columns: GridColumns) => void;
  /** Số điều kiện lọc đang chọn, hiện trên nút mở bộ lọc (màn hình nhỏ) */
  activeCount: number;
  onOpenFilters: () => void;
}

/** "Hiển thị 1–12 trong 48 sản phẩm" + sắp xếp + chọn số cột (+ nút Bộ lọc trên màn hình nhỏ) */
const ShopToolbar = ({
  pagination,
  shownCount,
  sort,
  onSortChange,
  columns,
  onColumnsChange,
  activeCount,
  onOpenFilters,
}: ShopToolbarProps) => {
  const from = pagination && shownCount > 0 ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const to = pagination && shownCount > 0 ? from + shownCount - 1 : 0;

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenFilters}
          className="inline-flex h-9 items-center gap-2 border border-border bg-white px-3 text-sm font-medium text-gray-800 hover:border-primary lg:hidden"
        >
          <SlidersHorizontalIcon className="size-4" aria-hidden="true" />
          Bộ lọc
          {activeCount > 0 && (
            <span className="min-w-5 rounded-full bg-primary px-1.5 text-center text-xs text-primary-foreground">
              {activeCount}
            </span>
          )}
        </button>

        <p className="text-sm font-light text-gray-500" aria-live="polite">
          {pagination ? (
            shownCount > 0 ? (
              <>
                Hiển thị{" "}
                <span className="font-medium text-gray-800">
                  {from}–{to}
                </span>{" "}
                trong <span className="font-medium text-gray-800">{pagination.total}</span> sản phẩm
              </>
            ) : (
              "Không có sản phẩm"
            )
          ) : (
            "Đang tải sản phẩm..."
          )}
        </p>
      </div>

      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 text-sm font-light text-gray-500">
          Sắp xếp:
          <span className="relative">
            <select
              value={sort}
              onChange={(event) => onSortChange(event.target.value as SortValue)}
              className="h-9 appearance-none border border-border bg-white py-0 pr-8 pl-3 text-sm font-normal text-gray-800 outline-none focus:border-primary"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <CaretDownIcon
              className="pointer-events-none absolute top-1/2 right-2 size-4 -translate-y-1/2 text-gray-500"
              aria-hidden="true"
            />
          </span>
        </label>

        {/* Số cột chỉ có nghĩa từ lg trở lên (dưới đó lưới tự co 2–3 cột) */}
        <div role="group" aria-label="Số cột hiển thị" className="hidden items-center gap-1 lg:flex">
          {COLUMN_OPTIONS.map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              aria-label={label}
              aria-pressed={columns === value}
              onClick={() => onColumnsChange(value)}
              className={cn(
                "flex size-8 items-center justify-center transition-colors",
                columns === value ? "text-primary-dark" : "text-gray-400 hover:text-gray-800",
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ShopToolbar;
