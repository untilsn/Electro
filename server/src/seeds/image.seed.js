import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import config from "../config/env.config.js";
import connectDB from "../config/database.config.js";
import Brand from "../models/brand.model.js";
import Category from "../models/category.model.js";
import { uploadImage, deleteImage } from "../utils/cloudinary.util.js";

/**
 * Upload ảnh trong src/seed-assets lên Cloudinary rồi lưu url + public_id vào MongoDB.
 * Chạy:        pnpm seed:image  (hoặc npm run seed:image)
 * Ghi đè ảnh:  pnpm seed:image -- --force  (ảnh cũ có public_id khác sẽ bị xóa khỏi Cloudinary)
 *
 * Yêu cầu đã chạy seed:category và seed:brand (document phải tồn tại theo slug).
 * - Document đã có ảnh -> bỏ qua (trừ khi có --force).
 * - Document không tồn tại / thiếu file / upload hoặc cập nhật DB lỗi -> báo lỗi, chạy tiếp mục khác.
 * - Chạy lại an toàn: public_id cố định theo slug nên không sinh ảnh trùng trên Cloudinary.
 */
const ASSETS_DIR = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "seed-assets",
);
const FORCE = process.argv.includes("--force");

// Mapping RÕ RÀNG: slug document -> tên file trong folder (không suy đoán từ tên file)
const CATEGORY_IMAGES = {
  smartphone: "phone.jfif",
  laptop: "laptop.jfif",
  headphone: "headphone.jfif",
  keyboard: "keyborad.jfif", // tên file đang gõ sai chính tả, giữ nguyên
  mouse: "mourse.jfif", // tên file đang gõ sai chính tả, giữ nguyên
};

const BRAND_LOGOS = {
  apple: "apple-11.png",
  samsung: "samsung-8.png",
  xiaomi: "xiaomi-1.png",
  oppo: "oppo-2022-1.png",
  asus: "asus.png",
  dell: "dell-2.png",
  lenovo: "lenovo-logo-2015.png",
  hp: "hp-5.png",
  msi: "micro-star-international-logo.png",
  sony: "sony-logo-1.png",
  jbl: "jbl-logo-2.png",
  logitech: "logitech-2-1.png",
  razer: "razer-1.png",
  keychron: "Keychron Logo - Colored - 2327x512 - zonalogo.com.png",
  akko: "Akko Logo.png",
};

const TARGETS = [
  {
    label: "Category",
    Model: Category,
    folder: "categories",
    urlField: "image",
    idField: "imagePublicId",
    files: CATEGORY_IMAGES,
  },
  {
    label: "Brand",
    Model: Brand,
    folder: "brands",
    urlField: "logo",
    idField: "logoPublicId",
    files: BRAND_LOGOS,
  },
];

const stats = { uploaded: 0, skipped: 0, notFound: 0, failed: 0 };

const processItem = async (target, slug, fileName) => {
  const { label, Model, folder, urlField, idField } = target;
  const tag = `${label} "${slug}"`;

  const doc = await Model.findOne({ slug }).select(`${urlField} ${idField}`);
  if (!doc) {
    console.warn(`! Không tìm thấy document: ${tag} (hãy chạy seed trước)`);
    stats.notFound++;
    return;
  }

  if (doc[urlField] && !FORCE) {
    console.log(`- Bỏ qua (đã có ảnh): ${tag}`);
    stats.skipped++;
    return;
  }

  const filePath = path.join(ASSETS_DIR, folder, fileName);
  if (!fs.existsSync(filePath)) {
    console.error(`x Thiếu file ảnh: ${tag} -> ${folder}/${fileName}`);
    stats.failed++;
    return;
  }

  let result;
  try {
    result = await uploadImage(filePath, `${folder}/${slug}`);
  } catch (error) {
    console.error(`x Upload lỗi: ${tag} - ${error.message}`);
    stats.failed++;
    return;
  }

  try {
    const { matchedCount } = await Model.updateOne(
      { _id: doc._id },
      { $set: { [urlField]: result.secure_url, [idField]: result.public_id } },
    );
    if (!matchedCount) throw new Error("document đã bị xóa");
  } catch (error) {
    // Ảnh đã lên Cloudinary nhưng DB chưa cập nhật: chạy lại script sẽ ghi đè đúng public_id này
    console.error(
      `x Cập nhật DB lỗi: ${tag} - ${error.message} (ảnh đã lên Cloudinary: ${result.public_id}, chạy lại để thử cập nhật DB)`,
    );
    stats.failed++;
    return;
  }

  // Dọn ảnh cũ nếu public_id đổi (vd đổi CLOUDINARY_BASE_FOLDER) để không để rác trên Cloudinary
  const oldPublicId = doc[idField];
  if (oldPublicId && oldPublicId !== result.public_id) {
    try {
      await deleteImage(oldPublicId);
      console.log(`  (đã xóa ảnh cũ: ${oldPublicId})`);
    } catch (error) {
      console.warn(`! Không xóa được ảnh cũ ${oldPublicId}: ${error.message}`);
    }
  }

  console.log(`+ Đã upload: ${tag} -> ${result.public_id}`);
  stats.uploaded++;
};

const run = async () => {
  const missingEnv = [
    "CLOUDINARY_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
  ].filter((key) => !config[key]);
  if (missingEnv.length) {
    throw new Error(`Thiếu biến môi trường trong .env: ${missingEnv.join(", ")}`);
  }

  console.log(`Thư mục gốc Cloudinary: ${config.CLOUDINARY_BASE_FOLDER || "(không có)"}`);
  await connectDB();

  try {
    for (const target of TARGETS) {
      // Cảnh báo file có trong folder nhưng chưa có trong mapping (tránh sót ảnh)
      const mapped = new Set(Object.values(target.files));
      for (const file of fs.readdirSync(path.join(ASSETS_DIR, target.folder))) {
        if (!mapped.has(file)) {
          console.warn(`! File chưa có trong mapping: ${target.folder}/${file}`);
        }
      }

      for (const [slug, fileName] of Object.entries(target.files)) {
        await processItem(target, slug, fileName);
      }
    }
  } finally {
    await mongoose.disconnect();
  }

  console.log(
    `\nHoàn tất: ${stats.uploaded} đã upload, ${stats.skipped} bỏ qua, ${stats.notFound} không có document, ${stats.failed} lỗi.`,
  );
  if (stats.failed || stats.notFound) process.exitCode = 1;
};

run().catch((error) => {
  console.error("Seed image thất bại:", error.message);
  process.exit(1);
});
