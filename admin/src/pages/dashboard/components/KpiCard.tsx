import { ArrowDownRight, ArrowUpRight } from "@phosphor-icons/react";

import Sparkline from "@/components/charts/Sparkline";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { DashboardKpi, KpiTone } from "@/types/dashboard";
import { formatCompact, formatCurrency, formatNumber } from "@/utils/format";

const TONE_CLASS: Record<KpiTone, string> = {
  primary: "text-primary",
  secondary: "text-secondary",
  warning: "text-warning",
  danger: "text-danger",
};

const formatValue = ({ value, format }: Pick<DashboardKpi, "value" | "format">) => {
  if (format === "number") return formatNumber(value);
  // Số tiền lớn đọc gọn trong thẻ nhỏ: 339.000.000 ₫ -> 339 Tr ₫
  return value >= 10_000_000 ? `${formatCompact(value)} ₫` : formatCurrency(value);
};

interface KpiCardProps {
  kpi: DashboardKpi;
  /** Thẻ nổi bật (đảo màu nền/chữ như thiết kế) */
  highlight?: boolean;
}

export default function KpiCard({ kpi, highlight = false }: KpiCardProps) {
  const isUp = kpi.change >= 0;

  return (
    <div
      className={cn(
        "rounded-3xl border p-6 shadow-card",
        highlight
          ? "border-transparent bg-foreground text-background"
          : "border-border/60 bg-card text-card-foreground",
      )}
    >
      <p className={cn("text-sm", highlight ? "text-background/65" : "text-muted-foreground")}>
        {kpi.label}
      </p>

      <div className="mt-2 flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
        <p className="text-3xl font-semibold tracking-tight">{formatValue(kpi)}</p>
        <Sparkline data={kpi.series} className={TONE_CLASS[kpi.tone]} />
      </div>

      <Badge variant={isUp ? "success" : "danger"} className="mt-3">
        {isUp ? (
          <ArrowUpRight weight="bold" className="size-3" />
        ) : (
          <ArrowDownRight weight="bold" className="size-3" />
        )}
        {isUp ? "+" : ""}
        {kpi.change}%
      </Badge>
    </div>
  );
}
