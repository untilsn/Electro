import { cn } from "@/lib/utils";
import RatingStars from "@/components/common/RatingStars";
import type { RatingSummary } from "@/types/shop";

interface RatingSummaryPanelProps {
  summary: RatingSummary;
  /** Số sao đang lọc (undefined = tất cả) */
  selected: number | undefined;
  onSelect: (rating: number | undefined) => void;
}

/** Điểm trung bình + số đánh giá theo từng mức sao; bấm một mức để lọc danh sách. */
const RatingSummaryPanel = ({ summary, selected, onSelect }: RatingSummaryPanelProps) => (
  <div className="flex flex-col gap-5 border border-border p-5">
    <div className="flex items-center gap-4">
      <p className="text-5xl font-bold text-gray-800">{summary.ratingAverage.toFixed(1)}</p>
      <div className="flex flex-col gap-1">
        <RatingStars rating={summary.ratingAverage} />
        <p className="text-sm font-light text-gray-500">{summary.ratingCount} đánh giá</p>
      </div>
    </div>

    <ul className="flex flex-col gap-1" aria-label="Lọc theo số sao">
      {([5, 4, 3, 2, 1] as const).map((star) => {
        const count = summary.breakdown[String(star) as keyof RatingSummary["breakdown"]];
        const percent = summary.ratingCount > 0 ? (count / summary.ratingCount) * 100 : 0;
        const active = selected === star;

        return (
          <li key={star}>
            <button
              type="button"
              onClick={() => onSelect(active ? undefined : star)}
              aria-pressed={active}
              disabled={count === 0 && !active}
              className={cn(
                "flex w-full items-center gap-3 px-2 py-1.5 text-sm transition-colors hover:bg-gray-100 disabled:pointer-events-none disabled:opacity-50",
                active && "bg-primary-light",
              )}
            >
              <span className="w-10 text-left font-medium text-gray-800">{star} sao</span>
              <span className="h-2 flex-1 bg-gray-200" aria-hidden="true">
                <span className="block h-full bg-primary" style={{ width: `${percent}%` }} />
              </span>
              <span className="w-8 text-right font-light text-gray-600">{count}</span>
            </button>
          </li>
        );
      })}
    </ul>

    {selected !== undefined && (
      <button
        type="button"
        onClick={() => onSelect(undefined)}
        className="self-start text-sm font-medium text-primary-dark hover:underline"
      >
        Xem tất cả đánh giá
      </button>
    )}
  </div>
);

export default RatingSummaryPanel;
