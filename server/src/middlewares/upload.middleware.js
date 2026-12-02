import multer from "multer";
import { IMAGE_MAX_SIZE, imageUpload } from "../config/multer.config.js";
import AppError from "../utils/error.util.js";

const MAX_SIZE_MB = IMAGE_MAX_SIZE / 1024 / 1024;

/**
 * Nhận 1 ảnh từ multipart field `fieldName` và gắn vào `req.file`.
 * Lỗi của multer (quá dung lượng, sai field...) được đổi thành AppError 400
 * để error middleware trả JSON đúng định dạng thay vì 500.
 * `required: false` dùng cho cập nhật: không gửi ảnh thì giữ ảnh cũ.
 */
export const uploadSingleImage =
  (fieldName, { required = true } = {}) =>
  (req, res, next) => {
  imageUpload.single(fieldName)(req, res, (error) => {
    if (!error) {
      if (required && !req.file) {
        return next(new AppError(400, "Vui lòng chọn một ảnh để tải lên."));
      }
      return next();
    }

    if (error instanceof multer.MulterError) {
      const message =
        error.code === "LIMIT_FILE_SIZE"
          ? `Ảnh không được vượt quá ${MAX_SIZE_MB}MB.`
          : "Tệp tải lên không hợp lệ.";
      return next(new AppError(400, message));
    }

    next(error);
  });
  };
