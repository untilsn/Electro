import { cn } from "@/lib/utils";

interface LegendItemProps {
  label: string;
  /** Màu chấm, đặt bằng class `bg-*` */
  dotClassName: string;
  className?: string;
}

export default function LegendItem({ label, dotClassName, className }: LegendItemProps) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-sm text-muted-foreground", className)}>
      <span aria-hidden="true" className={cn("size-2.5 rounded-full", dotClassName)} />
      {label}
    </span>
  );
}
