import { ADMIN_ENDPOINTS } from "@/api/endpoints";
import axiosAdmin from "@/lib/axios";
import type { DashboardStats } from "@/types/dashboard";

export const dashboardApi = {
  /** Summary endpoint: 1 request trả về toàn bộ số liệu của trang Tổng quan */
  getStats: () =>
    axiosAdmin
      .get<{ data: DashboardStats }>(ADMIN_ENDPOINTS.dashboardStats)
      .then((res) => res.data.data),
};
