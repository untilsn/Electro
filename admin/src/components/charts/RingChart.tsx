import { cn } from "@/lib/utils";

export interface Ring {
  /** 0 – 100 */
  value: number;
  /** Màu cung tròn, đặt bằng class `stroke-*` */
  className: string;
  label: string;
}

interface RingChartProps {
  /** Từ vòng ngoài vào trong */
  rings: Ring[];
  className?: string;
}

const SIZE = 240;
const CENTER = SIZE / 2;
const STROKE = 20;
const GAP = 7;
const OUTER_RADIUS = CENTER - STROKE / 2 - 2;

/** Biểu đồ vòng đồng tâm (radial): mỗi vòng là một phần trăm */
export default function RingChart({ rings, className }: RingChartProps) {
  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      role="img"
      aria-label={rings.map((r) => `${r.label}: ${r.value}%`).join(", ")}
      className={cn("h-auto w-full max-w-60", className)}
    >
      {rings.map((ring, i) => {
        const radius = OUTER_RADIUS - i * (STROKE + GAP);
        const circumference = 2 * Math.PI * radius;
        const length = (Math.min(Math.max(ring.value, 0), 100) / 100) * circumference;

        return (
          <g key={ring.label} transform={`rotate(-90 ${CENTER} ${CENTER})`}>
            <circle
              cx={CENTER}
              cy={CENTER}
              r={radius}
              fill="none"
              strokeWidth={STROKE}
              className="stroke-muted"
            />
            <circle
              cx={CENTER}
              cy={CENTER}
              r={radius}
              fill="none"
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeDasharray={`${length} ${circumference}`}
              className={ring.className}
            />
          </g>
        );
      })}
    </svg>
  );
}
