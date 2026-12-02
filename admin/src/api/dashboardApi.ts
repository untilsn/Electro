import { dashboardMock } from "@/constants/dashboardMock";
import type { DashboardStats } from "@/types/dashboard";

export const dashboardApi = {
  /**
   * TODO: gọi API thật khi server có:
   *   axiosAdmin.get<DashboardStats>(ADMIN_ENDPOINTS.dashboardStats).then((res) => res.data)
   * Hiện trả về dữ liệu mẫu để dựng giao diện.
   */
  getStats: (): Promise<DashboardStats> =>
    new Promise((resolve) => setTimeout(() => resolve(dashboardMock), 400)),
};
