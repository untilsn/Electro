import cloudinary from "../config/cloudinary.config.js";
import config from "../config/env.config.js";

/**
 * Upload 1 ảnh từ đường dẫn local lên Cloudinary.
 * public_id cố định = <CLOUDINARY_BASE_FOLDER>/<subPath> (vd "electro/brands/apple")
 * => upload lại sẽ GHI ĐÈ cùng 1 ảnh, không sinh ảnh trùng trên Cloudinary.
 * asset_folder: để ảnh hiện đúng thư mục trong Media Library (tài khoản dùng dynamic folders).
 * Trả về kết quả của Cloudinary (dùng secure_url và public_id).
 */
export const uploadImage = (filePath, subPath) => {
  const publicId = [config.CLOUDINARY_BASE_FOLDER, subPath]
    .filter(Boolean)
    .join("/");

  return cloudinary.uploader.upload(filePath, {
    public_id: publicId,
    asset_folder: publicId.split("/").slice(0, -1).join("/"),
    resource_type: "image",
    overwrite: true,
    invalidate: true,
  });
};

/**
 * Upload 1 ảnh từ buffer (multer memoryStorage) lên Cloudinary.
 * Khác uploadImage: public_id do người gọi truyền vào nên có thể KHÔNG cố định
 * (vd avatar có timestamp để mỗi lần đổi là một URL mới, tránh cache cũ).
 * `options` (vd transformation) được gộp thêm vào lệnh upload.
 */
export const uploadImageBuffer = (buffer, subPath, options = {}) => {
  const publicId = [config.CLOUDINARY_BASE_FOLDER, subPath]
    .filter(Boolean)
    .join("/");

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        public_id: publicId,
        asset_folder: publicId.split("/").slice(0, -1).join("/"),
        resource_type: "image",
        overwrite: true,
        invalidate: true,
        ...options,
      },
      (error, result) => (error ? reject(error) : resolve(result)),
    );

    stream.end(buffer);
  });
};

/** Xóa 1 ảnh theo public_id (dùng khi thay ảnh hoặc dọn ảnh cũ). */
export const deleteImage = (publicId) =>
  cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
    invalidate: true,
  });
