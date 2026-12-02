import { STATUS_FILTERS, type StatusFilter } from "@/constants/tableConstant";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/utils/format";

interface StatusTabsProps<T extends string = StatusFilter> {
  value: T;
  /** Nhãn các tab; mặc định là Tất cả / Đang hiển thị / Đang ẩn */
  filters?: { value: T; label: string }[];
  /** Số lượng theo từng tab; chưa có thì hiện "–" */
  counts?: Partial<Record<T, number>>;
  onChange: (value: T) => void;
}

/** Tab lọc theo trạng thái hiển thị kèm số lượng – dùng chung cho các trang danh sách */
export default function StatusTabs<T extends string = StatusFilter>({
  value,
  filters = STATUS_FILTERS as unknown as { value: T; label: string }[],
  counts,
  onChange,
}: StatusTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label="Lọc theo trạng thái"
      className="inline-flex max-w-full [scrollbar-width:none] overflow-x-auto rounded-2xl bg-muted p-1 [&::-webkit-scrollbar]:hidden"
    >
      {filters.map((tab) => {
        const active = tab.value === value;
        const count = counts?.[tab.value];

        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={cn(
              "flex h-9 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-medium transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
              active
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
            <span
              className={cn(
                "min-w-6 rounded-full px-1.5 py-0.5 text-center text-xs tabular-nums",
                active ? "bg-primary/15 text-primary" : "bg-background/60",
              )}
            >
              {count === undefined ? "–" : formatNumber(count)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
