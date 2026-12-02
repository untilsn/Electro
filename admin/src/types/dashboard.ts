export type KpiTone = "primary" | "secondary" | "warning" | "danger";

export interface DashboardKpi {
  id: "orders" | "sales" | "sessions" | "averageOrder";
  label: string;
  value: number;
  /** `currency` hiển thị theo VND, `number` hiển thị số thường */
  format: "number" | "currency";
  /** % thay đổi so với kỳ trước (âm = giảm) */
  change: number;
  /** Dãy số vẽ biểu đồ mini */
  series: number[];
  tone: KpiTone;
}

export interface MonthlySales {
  label: string;
  online: number;
  offline: number;
}

export interface SalesDistribution {
  online: number;
  offline: number;
  returns: number;
}

export type OrderStatus = "pending" | "shipping" | "received" | "cancelled";

export interface RecentOrder {
  id: string;
  product: string;
  /** Ảnh sản phẩm (URL); thiếu hoặc lỗi thì hiện icon */
  image?: string | null;
  /** ISO date */
  date: string;
  price: number;
  status: OrderStatus;
}

export interface MonthlyCustomers {
  label: string;
  loyal: number;
  fresh: number;
}

export interface DashboardStats {
  kpis: DashboardKpi[];
  sales: MonthlySales[];
  distribution: SalesDistribution;
  recentOrders: RecentOrder[];
  customers: MonthlyCustomers[];
}
