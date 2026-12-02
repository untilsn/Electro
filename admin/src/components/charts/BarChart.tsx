import { niceScale } from "@/lib/chart";
import { formatCompact } from "@/utils/format";

export interface BarDatum {
  label: string;
  a: number;
  b: number;
}

interface BarChartProps {
  data: BarDatum[];
  /** Tên 2 series, dùng cho tooltip mặc định của trình duyệt */
  names: [string, string];
}

const W = 640;
const H = 300;
const PAD = { top: 12, right: 8, bottom: 32, left: 48 };
const BAR_W = 8;
const BAR_GAP = 3;

/** Cột đôi theo tháng: series A (chart-1) và series B (chart-2) */
export default function BarChart({ data, names }: BarChartProps) {
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const { max: yMax, intervals } = niceScale(Math.max(...data.flatMap((d) => [d.a, d.b]), 0));
  const groupW = innerW / data.length;

  const y = (value: number) => PAD.top + innerH - (value / yMax) * innerH;
  const barHeight = (value: number) => Math.max((value / yMax) * innerH, 0);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Biểu đồ cột: ${names[0]} và ${names[1]} theo tháng`}
      className="h-auto w-full"
    >
      {Array.from({ length: intervals + 1 }, (_, i) => {
        const value = (yMax / intervals) * i;
        return (
          <g key={i}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y(value)}
              y2={y(value)}
              className="stroke-chart-grid"
              strokeWidth="1"
            />
            <text
              x={PAD.left - 12}
              y={y(value) + 4}
              textAnchor="end"
              className="fill-muted-foreground text-[12px]"
            >
              {value === 0 ? "0" : formatCompact(value)}
            </text>
          </g>
        );
      })}

      {data.map((d, i) => {
        const cx = PAD.left + groupW * i + groupW / 2;
        return (
          <g key={d.label}>
            <rect
              x={cx - BAR_W - BAR_GAP / 2}
              y={y(d.a)}
              width={BAR_W}
              height={barHeight(d.a)}
              rx={BAR_W / 2}
              className="fill-chart-1"
            >
              <title>{`${d.label} · ${names[0]}: ${formatCompact(d.a)}`}</title>
            </rect>
            <rect
              x={cx + BAR_GAP / 2}
              y={y(d.b)}
              width={BAR_W}
              height={barHeight(d.b)}
              rx={BAR_W / 2}
              className="fill-chart-2"
            >
              <title>{`${d.label} · ${names[1]}: ${formatCompact(d.b)}`}</title>
            </rect>
            <text
              x={cx}
              y={H - 8}
              textAnchor="middle"
              className="fill-muted-foreground text-[12px]"
            >
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
