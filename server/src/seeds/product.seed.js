import mongoose from "mongoose";
import connectDB from "../config/database.config.js";
import Brand from "../models/brand.model.js";
import Category from "../models/category.model.js";
import Product from "../models/product.model.js";
import { createProduct } from "../services/product.service.js";

/**
 * Seed 5 sản phẩm mẫu, đủ các tình huống trong thiết kế (mọi sản phẩm đều có variant):
 *  - Điện thoại : nhiều màu + dung lượng, giá khác nhau, có giảm giá theo từng variant
 *  - Laptop     : variant theo RAM / SSD
 *  - Tai nghe   : chỉ khác màu, giá giống nhau, giảm giá đồng loạt
 *  - Chuột      : không có phân loại -> 1 variant mặc định (attributes = {}), có giảm giá
 *
 * Yêu cầu đã chạy seed:category và seed:brand. Chạy: pnpm seed:product
 * Sản phẩm đã tồn tại (theo tên) sẽ được giữ nguyên. Ảnh là placeholder - thay bằng ảnh thật sau.
 */
const img = (text) => `https://placehold.co/800x800/png?text=${encodeURIComponent(text)}`;

const PRODUCTS = [
  {
    name: "iPhone 17 Pro",
    category: "smartphone",
    brand: "apple",
    isHot: true,
    description: "iPhone 17 Pro chip A19 Pro, màn hình 6.3 inch, camera Pro.",
    images: [img("iPhone 17 Pro"), img("iPhone 17 Pro 2"), img("iPhone 17 Pro 3")],
    specifications: { os: "iOS", ram: "12GB", chip: "Apple A19 Pro", screen_size: 6.3, battery: 4252, support_5g: true },
    variants: [
      { attributes: { "Màu sắc": "Bạc", "Dung lượng": "256GB" }, price: 29990000, stock: 10 },
      { attributes: { "Màu sắc": "Bạc", "Dung lượng": "512GB" }, price: 35990000, stock: 5 },
      { attributes: { "Màu sắc": "Cam", "Dung lượng": "256GB" }, price: 30490000, stock: 8, discountPercent: 5 },
      { attributes: { "Màu sắc": "Cam", "Dung lượng": "512GB" }, price: 36490000, stock: 3, discountPercent: 5 },
    ],
  },
  {
    name: "Samsung Galaxy S25 Ultra",
    category: "smartphone",
    brand: "samsung",
    isHot: true,
    description: "Galaxy S25 Ultra màn hình 6.9 inch, bút S Pen, camera 200MP.",
    images: [img("Galaxy S25 Ultra"), img("Galaxy S25 Ultra 2")],
    specifications: { os: "Android", ram: "12GB", chip: "Snapdragon 8 Elite", screen_size: 6.9, battery: 5000, support_5g: true },
    variants: [
      { attributes: { "Màu sắc": "Đen", "Dung lượng": "256GB" }, price: 33990000, stock: 12, discountPercent: 10 },
      { attributes: { "Màu sắc": "Đen", "Dung lượng": "512GB" }, price: 37990000, stock: 6, discountPercent: 10 },
      { attributes: { "Màu sắc": "Xám", "Dung lượng": "256GB" }, price: 33990000, stock: 0 },
    ],
  },
  {
    name: "MacBook Air M4 13 inch",
    category: "laptop",
    brand: "apple",
    description: "MacBook Air M4 mỏng nhẹ, pin cả ngày.",
    images: [img("MacBook Air M4")],
    specifications: { cpu: "Apple M4", gpu: "Apple M4 10-core GPU", screen_size: 13.6, resolution: "2K", os: "macOS", weight: 1.24 },
    variants: [
      { attributes: { RAM: "16GB", SSD: "256GB" }, price: 27990000, stock: 7 },
      { attributes: { RAM: "16GB", SSD: "512GB" }, price: 32990000, stock: 4 },
      { attributes: { RAM: "24GB", SSD: "512GB" }, price: 38990000, stock: 2, discountPercent: 8 },
    ],
  },
  {
    name: "Sony WH-1000XM5",
    category: "headphone",
    brand: "sony",
    description: "Tai nghe chụp tai chống ồn chủ động, pin 30 giờ.",
    images: [img("Sony WH-1000XM5"), img("Sony WH-1000XM5 2")],
    specifications: { headphone_type: "Over-ear", connection: "Bluetooth", anc: true, battery_life: 30, has_mic: true },
    variants: [
      { attributes: { "Màu sắc": "Đen" }, price: 7490000, stock: 20, discountPercent: 10 },
      { attributes: { "Màu sắc": "Bạc" }, price: 7490000, stock: 15, discountPercent: 10 },
    ],
  },
  {
    name: "Logitech B170",
    category: "mouse",
    brand: "logitech",
    description: "Chuột không dây 2.4GHz, nhỏ gọn, pin bền.",
    images: [img("Logitech B170")],
    specifications: { connection: "2.4GHz", max_dpi: 1000, sensor: "Optical", weight: 63, buttons: 3 },
    variants: [{ price: 250000, discountPercent: 10, stock: 50 }],
  },
];

const run = async () => {
  await connectDB();
  await Product.init();

  for (const { category, brand, ...data } of PRODUCTS) {
    if (await Product.exists({ name: data.name }).collation({ locale: "vi", strength: 2 })) {
      console.log(`- Bỏ qua (đã tồn tại): ${data.name}`);
      continue;
    }

    const [categoryDoc, brandDoc] = await Promise.all([
      Category.findOne({ slug: category }),
      Brand.findOne({ slug: brand }),
    ]);
    if (!categoryDoc || !brandDoc) {
      throw new Error(`Thiếu danh mục "${category}" hoặc thương hiệu "${brand}" - hãy chạy seed:category và seed:brand trước.`);
    }

    await createProduct({ ...data, category: categoryDoc._id, brand: brandDoc._id });

    console.log(`+ Đã tạo: ${data.name} (${data.variants.length} phân loại)`);
  }

  await mongoose.disconnect();
};

run().catch((error) => {
  console.error("Seed product thất bại:", error.message, error.extra ?? "");
  process.exit(1);
});
