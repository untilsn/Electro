export interface Point {
  x: number;
  y: number;
}

/** Nối các điểm bằng đường cong mượt (Catmull-Rom -> Bezier) */
export function smoothPath(points: Point[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M${points[0].x},${points[0].y}`;

  let d = `M${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C${cp1x},${cp1y} ${cp2x},${cp2y} ${p2.x},${p2.y}`;
  }
  return d;
}

export interface NiceScale {
  /** Giá trị lớn nhất của trục (đã làm tròn lên) */
  max: number;
  /** Số khoảng chia (số vạch = intervals + 1) */
  intervals: number;
}

const NICE_STEPS = [1, 2, 2.5, 5, 10];

/**
 * Chọn bước chia "đẹp" (1, 2, 2.5, 5 × 10^n) sao cho trục có tối đa `maxIntervals` khoảng.
 * Vd giá trị lớn nhất 26 000 000 -> max 30 000 000, 6 khoảng (mỗi khoảng 5 000 000).
 */
export function niceScale(value: number, maxIntervals = 6): NiceScale {
  if (value <= 0) return { max: maxIntervals, intervals: maxIntervals };

  const magnitude = 10 ** Math.floor(Math.log10(value / maxIntervals));

  for (const factor of NICE_STEPS) {
    const step = factor * magnitude;
    const intervals = Math.ceil(value / step);
    if (intervals <= maxIntervals) return { max: step * intervals, intervals };
  }

  const step = 10 * magnitude;
  return { max: step * maxIntervals, intervals: maxIntervals };
}
