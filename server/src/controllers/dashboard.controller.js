import { getDashboardStats } from "../services/dashboard.service.js";

/** Admin: toàn bộ số liệu trang Tổng quan trong 1 lần gọi */
export const getDashboardStatsController = async (req, res, next) => {
  try {
    const data = await getDashboardStats();

    return res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};
