import multer from "multer";
import AppError from "../utils/error.util.js";

export const IMAGE_MAX_SIZE = 2 * 1024 * 1024; // 2MB
export const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

/**
 * Multer giữ file trong RAM (req.file.buffer) rồi đẩy thẳng lên Cloudinary,
 * không ghi file tạm xuống ổ đĩa của server.
 */
export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: IMAGE_MAX_SIZE, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!IMAGE_MIME_TYPES.includes(file.mimetype)) {
      return cb(new AppError(400, "Chỉ chấp nhận ảnh JPG, PNG hoặc WebP."));
    }
    cb(null, true);
  },
});
