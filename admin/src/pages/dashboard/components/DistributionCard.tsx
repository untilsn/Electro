import RingChart from "@/components/charts/RingChart";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import type { SalesDistribution } from "@/types/dashboard";

import LegendItem from "./ChartLegend";

export default function DistributionCard({ data }: { data: SalesDistribution }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Cơ cấu doanh thu</CardTitle>
      </CardHeader>

      <div className="flex justify-center">
        <RingChart
          rings={[
            { label: "Online", value: data.online, className: "stroke-chart-1" },
            { label: "Cửa hàng", value: data.offline, className: "stroke-chart-2" },
            { label: "Hoàn trả", value: data.returns, className: "stroke-chart-3" },
          ]}
        />
      </div>

      <ul className="mt-6 space-y-2.5">
        {[
          { label: "Online", dot: "bg-chart-1", value: data.online },
          { label: "Cửa hàng", dot: "bg-chart-2", value: data.offline },
          { label: "Hoàn trả", dot: "bg-chart-3", value: data.returns },
        ].map((item) => (
          <li key={item.label} className="flex items-center justify-between">
            <LegendItem label={item.label} dotClassName={item.dot} className="text-foreground" />
            <span className="text-sm font-medium">{item.value}%</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
