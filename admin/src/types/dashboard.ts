import type { OrderStatus, PaymentMethod } from "@/types/order";

export type KpiTone = "primary" | "secondary" | "warning" | "danger";

export interface DashboardKpi {
  id: "orders" | "sales" | "customers" | "averageOrder";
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

/** Doanh thu đã thu theo tháng: online = VNPay + chuyển khoản, cod = thanh toán khi nhận hàng */
export interface MonthlySales {
  label: string;
  online: number;
  cod: number;
}

/** % doanh thu theo phương thức thanh toán (tổng = 100, hoặc toàn 0 khi chưa có doanh thu) */
export type SalesDistribution = Record<PaymentMethod, number>;

export interface RecentOrder {
  id: string;
  /** Mã đơn hiển thị, vd "EL-2611301234" */
  code: string;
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
  generatedAt: string;
  kpis: DashboardKpi[];
  sales: MonthlySales[];
  distribution: SalesDistribution;
  recentOrders: RecentOrder[];
  customers: MonthlyCustomers[];
}
