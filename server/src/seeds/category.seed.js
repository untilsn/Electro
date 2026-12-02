import mongoose from "mongoose";
import connectDB from "../config/database.config.js";
import Category from "../models/category.model.js";

/**
 * Seed 5 nhóm sản phẩm. Chạy: pnpm seed:category (hoặc npm run seed:category)
 *
 * Chỉ khai báo THÔNG SỐ KỸ THUẬT (hiển thị + lọc).
 * Màu sắc, dung lượng, RAM/SSD của laptop, switch của bàn phím... là lựa chọn mua hàng
 * => nằm ở ProductVariant, không khai báo ở đây.
 *
 * An toàn khi chạy lại: danh mục đã tồn tại (theo slug) sẽ được giữ nguyên, không ghi đè.
 */
const text = (name, key, extra = {}) => ({ name, key, type: "text", ...extra });
const number = (name, key, unit, extra = {}) => ({
  name,
  key,
  type: "number",
  unit,
  ...extra,
});
const select = (name, key, options, extra = {}) => ({
  name,
  key,
  type: "select",
  options,
  ...extra,
});
const bool = (name, key, extra = {}) => ({
  name,
  key,
  type: "boolean",
  ...extra,
});

const CATEGORIES = [
  {
    name: "Điện thoại",
    slug: "smartphone",
    description: "Điện thoại thông minh chính hãng",
    order: 1,
    attributes: [
      select("Hệ điều hành", "os", ["iOS", "Android"], {
        required: true,
        filterable: true,
      }),
      select("RAM", "ram", ["4GB", "6GB", "8GB", "12GB", "16GB"], {
        required: true,
        filterable: true,
      }),
      text("Chipset", "chip", { filterable: true }),
      number("Kích thước màn hình", "screen_size", "inch", {
        filterable: true,
        ranges: [{ max: 6 }, { min: 6, max: 6.5 }, { min: 6.5 }],
      }),
      number("Dung lượng pin", "battery", "mAh", {
        filterable: true,
        ranges: [{ max: 4000 }, { min: 4000, max: 5000 }, { min: 5000 }],
      }),
      bool("Hỗ trợ 5G", "support_5g", { filterable: true }),
    ],
  },
  {
    name: "Laptop",
    slug: "laptop",
    description: "Laptop văn phòng, đồ họa và gaming",
    order: 2,
    attributes: [
      text("CPU", "cpu", { required: true, filterable: true }),
      text("Card đồ họa", "gpu", { filterable: true }),
      number("Kích thước màn hình", "screen_size", "inch", {
        filterable: true,
        ranges: [{ max: 14 }, { min: 14, max: 16 }, { min: 16 }],
      }),
      select(
        "Độ phân giải",
        "resolution",
        ["HD", "Full HD", "2K", "2.8K OLED", "4K"],
        { filterable: true },
      ),
      select("Hệ điều hành", "os", ["Windows", "macOS", "Linux", "Không"], {
        filterable: true,
      }),
      number("Trọng lượng", "weight", "kg"),
    ],
  },
  {
    name: "Tai nghe",
    slug: "headphone",
    description: "Tai nghe không dây và có dây",
    order: 3,
    attributes: [
      select(
        "Kiểu tai nghe",
        "headphone_type",
        ["Over-ear", "On-ear", "In-ear", "True wireless"],
        { required: true, filterable: true },
      ),
      select("Kết nối", "connection", ["Bluetooth", "Có dây", "2.4GHz"], {
        required: true,
        filterable: true,
      }),
      bool("Chống ồn chủ động (ANC)", "anc", { filterable: true }),
      number("Thời lượng pin", "battery_life", "giờ", {
        filterable: true,
        ranges: [{ max: 20 }, { min: 20, max: 40 }, { min: 40 }],
      }),
      bool("Có micro", "has_mic"),
    ],
  },
  {
    name: "Bàn phím",
    slug: "keyboard",
    description: "Bàn phím cơ và bàn phím văn phòng",
    order: 4,
    attributes: [
      select(
        "Layout",
        "layout",
        ["Full-size", "TKL", "75%", "65%", "60%"],
        { required: true, filterable: true },
      ),
      select(
        "Kết nối",
        "connection",
        ["Có dây", "Bluetooth", "2.4GHz", "Đa kết nối"],
        { required: true, filterable: true },
      ),
      bool("Hot-swap", "hot_swap", { filterable: true }),
      bool("Đèn nền", "backlight"),
      text("Chất liệu keycap", "keycap_material"),
    ],
  },
  {
    name: "Chuột máy tính",
    slug: "mouse",
    description: "Chuột văn phòng và chuột gaming",
    order: 5,
    attributes: [
      select("Kết nối", "connection", ["Có dây", "Bluetooth", "2.4GHz"], {
        required: true,
        filterable: true,
      }),
      number("DPI tối đa", "max_dpi", "DPI", {
        filterable: true,
        ranges: [{ max: 3200 }, { min: 3200, max: 12000 }, { min: 12000 }],
      }),
      text("Cảm biến", "sensor"),
      number("Trọng lượng", "weight", "g"),
      number("Số nút", "buttons", "nút"),
    ],
  },
];

const run = async () => {
  await connectDB();
  await Category.init(); // đảm bảo các index (unique) đã được tạo

  for (const data of CATEGORIES) {
    const exists = await Category.exists({ slug: data.slug });
    if (exists) {
      console.log(`- Bỏ qua (đã tồn tại): ${data.name}`);
      continue;
    }
    await Category.create(data);
    console.log(`+ Đã tạo: ${data.name}`);
  }

  await mongoose.disconnect();
};

run().catch((error) => {
  console.error("Seed category thất bại:", error);
  process.exit(1);
});
