import { niceScale, smoothPath, type Point } from "@/lib/chart";
import { formatCompact } from "@/utils/format";

export interface LineDatum {
  label: string;
  a: number;
  b: number;
}

interface LineChartProps {
  data: LineDatum[];
  names: [string, string];
}

const W = 440;
const H = 280;
const PAD = { top: 12, right: 12, bottom: 34, left: 44 };

/** Hai đường cong mượt theo tháng: A (chart-1), B (chart-2) */
export default function LineChart({ data, names }: LineChartProps) {
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const { max: yMax, intervals } = niceScale(Math.max(...data.flatMap((d) => [d.a, d.b]), 0));

  const x = (i: number) =>
    PAD.left + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const y = (value: number) => PAD.top + innerH - (value / yMax) * innerH;

  const toPoints = (pick: (d: LineDatum) => number): Point[] =>
    data.map((d, i) => ({ x: x(i), y: y(pick(d)) }));

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Biểu đồ đường: ${names[0]} và ${names[1]} theo tháng`}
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
              x={PAD.left - 10}
              y={y(value) + 4}
              textAnchor="end"
              className="fill-muted-foreground text-[12px]"
            >
              {value === 0 ? "0" : formatCompact(value)}
            </text>
          </g>
        );
      })}

      {data.map((d, i) => (
        <text
          key={d.label}
          x={x(i)}
          y={H - 8}
          textAnchor="middle"
          className="fill-muted-foreground text-[12px]"
        >
          {d.label}
        </text>
      ))}

      <path
        d={smoothPath(toPoints((d) => d.b))}
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        className="stroke-chart-2"
      />
      <path
        d={smoothPath(toPoints((d) => d.a))}
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        className="stroke-chart-1"
      />
    </svg>
  );
}
