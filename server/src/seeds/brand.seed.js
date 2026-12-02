import mongoose from "mongoose";
import connectDB from "../config/database.config.js";
import Brand from "../models/brand.model.js";
import { generateSlug } from "../utils/slug.util.js";

/**
 * Seed các thương hiệu phổ biến cho 5 nhóm sản phẩm.
 * Chạy: pnpm seed:brand (hoặc npm run seed:brand)
 *
 * Thương hiệu tồn tại (theo slug) sẽ được giữ nguyên, không ghi đè.
 * Logo để trống - thêm sau trong trang admin.
 */
const BRANDS = [
  { name: "Apple", description: "iPhone, MacBook, AirPods" },
  { name: "Samsung", description: "Điện thoại Galaxy và phụ kiện" },
  { name: "Xiaomi", description: "Điện thoại, laptop và thiết bị thông minh" },
  { name: "OPPO", description: "Điện thoại thông minh" },
  { name: "Asus", description: "Laptop văn phòng, ROG và TUF Gaming" },
  { name: "Dell", description: "Laptop XPS, Inspiron, Alienware" },
  { name: "Lenovo", description: "Laptop ThinkPad, IdeaPad, Legion" },
  { name: "HP", description: "Laptop Pavilion, Envy, Omen" },
  { name: "MSI", description: "Laptop gaming và linh kiện" },
  { name: "Sony", description: "Tai nghe và thiết bị âm thanh" },
  { name: "JBL", description: "Tai nghe và loa" },
  { name: "Logitech", description: "Chuột, bàn phím và phụ kiện máy tính" },
  { name: "Razer", description: "Thiết bị gaming" },
  { name: "Keychron", description: "Bàn phím cơ" },
  { name: "Akko", description: "Bàn phím cơ" },
];

const run = async () => {
  await connectDB();
  await Brand.init(); // đảm bảo các index (unique) đã được tạo

  for (const data of BRANDS) {
    const slug = generateSlug(data.name);
    const exists = await Brand.exists({ slug });
    if (exists) {
      console.log(`- Bỏ qua (đã tồn tại): ${data.name}`);
      continue;
    }
    await Brand.create({ ...data, slug });
    console.log(`+ Đã tạo: ${data.name}`);
  }

  await mongoose.disconnect();
};

run().catch((error) => {
  console.error("Seed brand thất bại:", error);
  process.exit(1);
});
