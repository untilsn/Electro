import mongoose from "mongoose";
import AppError from "./error.util.js";

/** Escape ký tự đặc biệt để dùng chuỗi người dùng nhập trong $regex. */
export const escapeRegex = (text) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Phòng race condition: unique index vẫn có thể ném E11000 dù đã kiểm tra trùng trước đó. */
export const rethrowDuplicate = (error, message) => {
  if (error?.code === 11000) throw new AppError(409, message);
  throw error;
};

/**
 * Đếm sản phẩm theo điều kiện, vd countProducts({ category: id }) hoặc ({ brand: id }).
 * Product model có thể chưa tồn tại (đang phát triển) -> coi như 0.
 * Khi product.model.js được import ở đâu đó trong app, các check chặn xóa/sửa tự có hiệu lực.
 */
export const countProducts = async (filter) => {
  if (!mongoose.modelNames().includes("Product")) return 0;
  return mongoose.model("Product").countDocuments(filter);
};
