import { isAxiosError } from "axios";

/** Lỗi 404 từ API (vd slug sản phẩm / danh mục không tồn tại) */
export const isNotFoundError = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 404;
