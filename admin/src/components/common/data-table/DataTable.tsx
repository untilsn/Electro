import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, CaretUpDown } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { SortOrder } from "@/types/common";

export type { SortOrder };

export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  /** Có `sortKey` thì tiêu đề bấm được để sắp xếp (server sort) */
  sortKey?: string;
  align?: "left" | "center" | "right";
  className?: string;
  /**
   * Ẩn cột khi vùng bảng hẹp hơn mốc này (theo bề rộng của chính bảng - container query,
   * không phải bề rộng màn hình, nên đã tính cả sidebar). Dùng cho cột phụ để bảng không
   * phải cuộn ngang. Bỏ trống = luôn hiện.
   */
  hideBelow?: HideBelow;
  cell: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  /** Số dòng skeleton khi tải lần đầu */
  skeletonRows?: number;
  loading?: boolean;
  /** Đang tải lại nền (đổi trang, sắp xếp...) -> làm mờ nhẹ bảng */
  fetching?: boolean;
  selectedIds?: ReadonlySet<string>;
  onSelectedChange?: (next: Set<string>) => void;
  sortBy?: string;
  sortOrder?: SortOrder;
  onSortChange?: (sortKey: string) => void;
  empty?: ReactNode;
  caption: string;
  /** Class cho thẻ <table>, vd "min-w-300" khi bảng nhiều cột */
  tableClassName?: string;
}

const alignClass = { left: "text-left", center: "text-center", right: "text-right" } as const;

/** 4xl = 896px · 5xl = 1024px · 6xl = 1152px (bề rộng vùng bảng) */
export type HideBelow = "4xl" | "5xl" | "6xl";

// Liệt kê đủ chuỗi class để Tailwind quét được (không ghép chuỗi động)
const hideBelowClass: Record<HideBelow, string> = {
  "4xl": "@max-4xl:hidden",
  "5xl": "@max-5xl:hidden",
  "6xl": "@max-6xl:hidden",
};

const hideClass = (column: { hideBelow?: HideBelow }) =>
  column.hideBelow ? hideBelowClass[column.hideBelow] : undefined;

/**
 * Bảng dữ liệu dùng chung: sắp xếp theo cột, chọn dòng (kèm chọn tất cả trong trang),
 * skeleton khi tải. Phân trang đặt riêng ở <TablePagination />.
 */
export default function DataTable<T>({
  columns,
  rows,
  getRowId,
  skeletonRows = 8,
  loading = false,
  fetching = false,
  selectedIds,
  onSelectedChange,
  sortBy,
  sortOrder,
  onSortChange,
  empty,
  caption,
  tableClassName,
}: DataTableProps<T>) {
  const selectable = Boolean(selectedIds && onSelectedChange);
  const pageIds = rows.map(getRowId);
  const selectedOnPage = selectable ? pageIds.filter((id) => selectedIds!.has(id)).length : 0;
  const allSelected = pageIds.length > 0 && selectedOnPage === pageIds.length;
  const someSelected = selectedOnPage > 0 && !allSelected;

  const toggleAll = () => {
    if (!selectedIds || !onSelectedChange) return;
    const next = new Set(selectedIds);
    for (const id of pageIds) {
      if (allSelected) next.delete(id);
      else next.add(id);
    }
    onSelectedChange(next);
  };

  const toggleRow = (id: string) => {
    if (!selectedIds || !onSelectedChange) return;
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelectedChange(next);
  };

  return (
    // @container: để cột tự ẩn theo bề rộng bảng · overflow-x-auto + max-w-full: nếu vẫn thiếu chỗ thì
    // chỉ cuộn ngang TRONG bảng, không bao giờ đẩy rộng cả trang
    <div className="@container w-full max-w-full overflow-x-auto overscroll-x-contain">
      <table
        className={cn(
          "w-full min-w-215 border-collapse text-sm",
          fetching && "opacity-60 transition-opacity",
          tableClassName,
        )}
      >
        <caption className="sr-only">{caption}</caption>

        <thead>
          <tr className="border-y border-border/70 bg-muted/40">
            {selectable && (
              <th scope="col" className="w-12 py-3 pr-0 pl-5">
                <Checkbox
                  aria-label="Chọn tất cả các dòng trong trang"
                  checked={allSelected ? true : someSelected ? "indeterminate" : false}
                  disabled={loading || rows.length === 0}
                  onCheckedChange={toggleAll}
                />
              </th>
            )}

            {columns.map((column) => {
              const sorted = column.sortKey !== undefined && column.sortKey === sortBy;
              const SortIcon = !sorted ? CaretUpDown : sortOrder === "asc" ? ArrowUp : ArrowDown;

              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={
                    sorted ? (sortOrder === "asc" ? "ascending" : "descending") : undefined
                  }
                  className={cn(
                    "px-4 py-3 text-xs font-semibold tracking-wider whitespace-nowrap text-muted-foreground uppercase",
                    alignClass[column.align ?? "left"],
                    hideClass(column),
                  )}
                >
                  {column.sortKey && onSortChange ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onSortChange(column.sortKey!)}
                      className={cn(
                        "-mx-3 h-auto gap-1.5 px-3 py-1 text-xs font-semibold tracking-wider uppercase",
                        sorted && "text-primary hover:text-primary",
                      )}
                    >
                      {column.header}
                      <SortIcon className="size-3.5" weight={sorted ? "bold" : "regular"} />
                    </Button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {loading &&
            Array.from({ length: skeletonRows }, (_, index) => (
              <tr key={index} className="border-b border-border/50">
                {selectable && (
                  <td className="py-4 pl-5">
                    <Skeleton className="size-4.5 rounded-md" />
                  </td>
                )}
                {columns.map((column) => (
                  <td key={column.key} className={cn("px-4 py-4", hideClass(column))}>
                    <Skeleton className="h-5 w-full max-w-40" />
                  </td>
                ))}
              </tr>
            ))}

          {!loading &&
            rows.map((row) => {
              const id = getRowId(row);
              const selected = selectedIds?.has(id) ?? false;

              return (
                <tr
                  key={id}
                  data-selected={selected || undefined}
                  className={cn(
                    "border-b border-border/50 transition-colors last:border-b-0",
                    selected ? "bg-primary/8" : "hover:bg-muted/40",
                  )}
                >
                  {selectable && (
                    <td className="w-12 py-3.5 pr-0 pl-5">
                      <Checkbox
                        aria-label="Chọn dòng này"
                        checked={selected}
                        onCheckedChange={() => toggleRow(id)}
                      />
                    </td>
                  )}
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cn(
                        "px-4 py-3.5 align-middle",
                        alignClass[column.align ?? "left"],
                        hideClass(column),
                        column.className,
                      )}
                    >
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
        </tbody>
      </table>

      {!loading && rows.length === 0 && empty}
    </div>
  );
}
