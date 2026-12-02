import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useDashboardStats } from "@/hooks/useDashboard";
import { getErrorMessage } from "@/utils/error";

import CustomersCard from "./components/CustomersCard";
import DashboardSkeleton from "./components/DashboardSkeleton";
import DistributionCard from "./components/DistributionCard";
import KpiCard from "./components/KpiCard";
import RecentOrdersCard from "./components/RecentOrdersCard";
import SalesChartCard from "./components/SalesChartCard";

export default function DashboardPage() {
  const { data, isPending, isError, error, refetch } = useDashboardStats();

  if (isPending) return <DashboardSkeleton />;

  if (isError) {
    return (
      <Card className="flex flex-col items-center gap-4 py-16 text-center">
        <p className="text-muted-foreground">{getErrorMessage(error)}</p>
        <Button onClick={() => refetch()}>Thử lại</Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {data.kpis.map((kpi, index) => (
          <KpiCard key={kpi.id} kpi={kpi} highlight={index === 0} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <SalesChartCard data={data.sales} />
        </div>
        <DistributionCard data={data.distribution} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <RecentOrdersCard orders={data.recentOrders} />
        <CustomersCard data={data.customers} />
      </div>
    </div>
  );
}
