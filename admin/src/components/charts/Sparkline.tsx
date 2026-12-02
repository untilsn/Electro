import { useId } from "react";

import { smoothPath, type Point } from "@/lib/chart";
import { cn } from "@/lib/utils";

interface SparklineProps {
  data: number[];
  /** Màu đặt bằng class `text-*` (đường và vùng tô đều dùng currentColor) */
  className?: string;
}

const W = 120;
const H = 48;
const PAD = 3;

/** Biểu đồ mini trong thẻ KPI: đường mượt + vùng tô gradient */
export default function Sparkline({ data, className }: SparklineProps) {
  const gradientId = useId().replace(/:/g, "");
  if (data.length < 2) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points: Point[] = data.map((value, i) => ({
    x: PAD + (i / (data.length - 1)) * (W - PAD * 2),
    y: PAD + (1 - (value - min) / range) * (H - PAD * 2),
  }));

  const line = smoothPath(points);
  const area = `${line} L${points[points.length - 1].x},${H} L${points[0].x},${H} Z`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn("h-12 w-28 overflow-visible", className)}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.35" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradientId})`} />
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
