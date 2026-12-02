import LineChart from "@/components/charts/LineChart";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import type { MonthlyCustomers } from "@/types/dashboard";

import LegendItem from "./ChartLegend";

export default function CustomersCard({ data }: { data: MonthlyCustomers[] }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Khách hàng</CardTitle>
        <div className="flex items-center gap-5">
          <LegendItem label="Khách quen" dotClassName="bg-chart-1" />
          <LegendItem label="Khách mới" dotClassName="bg-chart-2" />
        </div>
      </CardHeader>

      <LineChart
        data={data.map((m) => ({ label: m.label, a: m.loyal, b: m.fresh }))}
        names={["Khách quen", "Khách mới"]}
      />
    </Card>
  );
}
