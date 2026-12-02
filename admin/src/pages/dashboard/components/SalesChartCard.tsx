import BarChart from "@/components/charts/BarChart";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import type { MonthlySales } from "@/types/dashboard";

import LegendItem from "./ChartLegend";

export default function SalesChartCard({ data }: { data: MonthlySales[] }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Doanh thu theo tháng</CardTitle>
        <div className="flex items-center gap-5">
          <LegendItem label="Online" dotClassName="bg-chart-1" />
          <LegendItem label="Cửa hàng" dotClassName="bg-chart-2" />
        </div>
      </CardHeader>

      <BarChart
        data={data.map((m) => ({ label: m.label, a: m.online, b: m.offline }))}
        names={["Online", "Cửa hàng"]}
      />
    </Card>
  );
}
