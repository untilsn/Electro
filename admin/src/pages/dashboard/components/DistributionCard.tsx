import RingChart from "@/components/charts/RingChart";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { PAYMENT_METHOD_SHORT_LABELS } from "@/constants/orderConstant";
import type { SalesDistribution } from "@/types/dashboard";
import type { PaymentMethod } from "@/types/order";

import LegendItem from "./ChartLegend";

const ITEMS: { method: PaymentMethod; dot: string; stroke: string }[] = [
  { method: "vnpay", dot: "bg-chart-1", stroke: "stroke-chart-1" },
  { method: "bank_transfer", dot: "bg-chart-2", stroke: "stroke-chart-2" },
  { method: "cod", dot: "bg-chart-3", stroke: "stroke-chart-3" },
];

export default function DistributionCard({ data }: { data: SalesDistribution }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Doanh thu theo thanh toán</CardTitle>
      </CardHeader>

      <div className="flex justify-center">
        <RingChart
          rings={ITEMS.map(({ method, stroke }) => ({
            label: PAYMENT_METHOD_SHORT_LABELS[method],
            value: data[method],
            className: stroke,
          }))}
        />
      </div>

      <ul className="mt-6 space-y-2.5">
        {ITEMS.map(({ method, dot }) => (
          <li key={method} className="flex items-center justify-between">
            <LegendItem
              label={PAYMENT_METHOD_SHORT_LABELS[method]}
              dotClassName={dot}
              className="text-foreground"
            />
            <span className="text-sm font-medium">{data[method]}%</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
