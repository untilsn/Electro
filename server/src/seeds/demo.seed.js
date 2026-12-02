import mongoose from "mongoose";
import connectDB from "../config/database.config.js";
import Brand from "../models/brand.model.js";
import Category from "../models/category.model.js";
import Product from "../models/product.model.js";
import { createProduct } from "../services/product.service.js";

/**
 * Sinh ~46 sản phẩm demo (phân bố đều 5 danh mục) để thử trang Shop: phân trang, bộ lọc, sắp xếp.
 * Yêu cầu đã chạy seed:category và seed:brand. Chạy: pnpm seed:demo
 * Dữ liệu cố định theo thứ tự (không ngẫu nhiên thật) nên chạy lại cho cùng kết quả; sản phẩm đã có (theo tên) được bỏ qua.
 */
const img = (text) => `https://placehold.co/800x800/png?text=${encodeURIComponent(text)}`;

// Bộ sinh số giả ngẫu nhiên có hạt giống: cùng seed -> cùng dữ liệu
const createRandom = (seed) => {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const random = createRandom(2026);
const pick = (list) => list[Math.floor(random() * list.length)];
const between = (min, max, step = 1) => min + Math.floor(random() * ((max - min) / step + 1)) * step;
const round = (value, unit) => Math.round(value / unit) * unit;
const maybeDiscount = () => (random() < 0.35 ? pick([5, 10, 15, 20]) : 0);

const COLORS = ["Đen", "Trắng", "Xanh", "Bạc", "Hồng"];

/** Mỗi danh mục: số lượng, thương hiệu, tên mẫu, và hàm sinh specifications + variants. */
const CATEGORIES = [
  {
    slug: "smartphone",
    count: 12,
    brands: ["apple", "samsung", "xiaomi", "oppo"],
    models: ["Pro", "Max", "Ultra", "Lite", "Plus", "Neo"],
    build: (brand) => {
      const base = between(7_000_000, 32_000_000, 500_000);
      const storages = pick([["128GB", "256GB"], ["256GB", "512GB"], ["128GB", "256GB", "512GB"]]);
      const colors = COLORS.slice(0, between(1, 3));
      return {
        specifications: {
          os: brand === "apple" ? "iOS" : "Android",
          ram: pick(["6GB", "8GB", "12GB", "16GB"]),
          chip: pick(["Apple A18", "Snapdragon 8 Gen 3", "Dimensity 9400", "Exynos 2500"]),
          screen_size: between(58, 69, 1) / 10,
          battery: between(3500, 6000, 100),
          support_5g: random() < 0.85,
        },
        variants: colors.flatMap((color) =>
          storages.map((storage, index) => ({
            attributes: { "Màu sắc": color, "Dung lượng": storage },
            price: round(base + index * 4_000_000, 10_000),
            discountPercent: maybeDiscount(),
            stock: between(0, 30),
          })),
        ),
      };
    },
  },
  {
    slug: "laptop",
    count: 10,
    brands: ["asus", "dell", "lenovo", "hp", "msi", "apple"],
    models: ["Zenbook", "Inspiron", "ThinkPad", "Pavilion", "Katana", "Vivobook"],
    build: (brand) => {
      const base = between(14_000_000, 38_000_000, 500_000);
      return {
        specifications: {
          cpu: pick(["Intel Core i5-13500H", "Intel Core i7-13700H", "AMD Ryzen 7 7840HS", "Apple M4"]),
          gpu: pick(["Intel Iris Xe", "NVIDIA RTX 4050", "NVIDIA RTX 4060", "AMD Radeon 780M"]),
          screen_size: pick([13.3, 14, 15.6, 16]),
          resolution: pick(["Full HD", "2K", "2.8K OLED"]),
          os: brand === "apple" ? "macOS" : "Windows",
          weight: between(12, 24, 1) / 10,
        },
        variants: [
          { attributes: { RAM: "16GB", SSD: "512GB" }, price: round(base, 10_000), discountPercent: maybeDiscount(), stock: between(0, 15) },
          { attributes: { RAM: "16GB", SSD: "1TB" }, price: round(base + 3_000_000, 10_000), discountPercent: maybeDiscount(), stock: between(0, 15) },
          { attributes: { RAM: "32GB", SSD: "1TB" }, price: round(base + 8_000_000, 10_000), discountPercent: maybeDiscount(), stock: between(0, 15) },
        ],
      };
    },
  },
  {
    slug: "headphone",
    count: 8,
    brands: ["sony", "jbl", "apple", "samsung"],
    models: ["Studio", "Tune", "Live", "Quantum", "Buds", "Elite"],
    build: () => {
      const base = between(600_000, 7_500_000, 50_000);
      return {
        specifications: {
          headphone_type: pick(["Over-ear", "On-ear", "In-ear", "True wireless"]),
          connection: pick(["Bluetooth", "Có dây", "2.4GHz"]),
          anc: random() < 0.5,
          battery_life: between(8, 60, 2),
          has_mic: random() < 0.9,
        },
        variants: COLORS.slice(0, between(1, 3)).map((color) => ({
          attributes: { "Màu sắc": color },
          price: round(base, 10_000),
          discountPercent: maybeDiscount(),
          stock: between(0, 40),
        })),
      };
    },
  },
  {
    slug: "keyboard",
    count: 8,
    brands: ["keychron", "akko", "logitech", "razer"],
    models: ["K", "Pro", "MX", "Huntsman", "Wireless", "Mini"],
    build: () => {
      const base = between(500_000, 4_500_000, 50_000);
      return {
        specifications: {
          layout: pick(["Full-size", "TKL", "75%", "65%", "60%"]),
          connection: pick(["Có dây", "Bluetooth", "2.4GHz", "Đa kết nối"]),
          hot_swap: random() < 0.5,
          backlight: random() < 0.7,
          keycap_material: pick(["PBT", "ABS", "PBT Double-shot"]),
        },
        variants: ["Red", "Brown", "Blue"].slice(0, between(1, 3)).map((switchName) => ({
          attributes: { Switch: switchName },
          price: round(base, 10_000),
          discountPercent: maybeDiscount(),
          stock: between(0, 25),
        })),
      };
    },
  },
  {
    slug: "mouse",
    count: 8,
    brands: ["logitech", "razer", "asus", "msi"],
    models: ["G", "Viper", "DeathAdder", "Pebble", "Master", "Lite"],
    build: () => ({
      specifications: {
        connection: pick(["Có dây", "Bluetooth", "2.4GHz"]),
        max_dpi: pick([1000, 1600, 3200, 8000, 16000, 26000]),
        sensor: pick(["Optical", "HERO 25K", "Focus Pro"]),
        weight: between(55, 110, 5),
        buttons: pick([3, 5, 6, 8]),
      },
      // Không phân loại -> 1 variant mặc định
      variants: [{ price: round(between(150_000, 3_500_000, 10_000), 10_000), discountPercent: maybeDiscount(), stock: between(0, 60) }],
    }),
  },
];

const run = async () => {
  await connectDB();
  await Product.init();

  const brands = new Map((await Brand.find()).map((brand) => [brand.slug, brand]));
  let created = 0;

  for (const config of CATEGORIES) {
    const category = await Category.findOne({ slug: config.slug });
    if (!category) throw new Error(`Thiếu danh mục "${config.slug}" - hãy chạy seed:category và seed:brand trước.`);

    for (let index = 1; index <= config.count; index++) {
      const brandSlug = config.brands[(index - 1) % config.brands.length];
      const brand = brands.get(brandSlug);
      if (!brand) throw new Error(`Thiếu thương hiệu "${brandSlug}" - hãy chạy seed:brand trước.`);

      const name = `${brand.name} ${config.models[(index - 1) % config.models.length]} ${100 + index * 7}`;
      if (await Product.exists({ name }).collation({ locale: "vi", strength: 2 })) continue;

      const { specifications, variants } = config.build(brandSlug);
      const product = await createProduct({
        name,
        category: category._id,
        brand: brand._id,
        description: `${name} - sản phẩm demo để thử trang Shop.`,
        images: [img(name), img(`${name} 2`)],
        specifications,
        isHot: index % 5 === 1,
        variants,
      });

      // Điểm đánh giá giả để thử sắp xếp "Nổi bật"/"Đánh giá" (không tạo bản ghi Review)
      await Product.updateOne(
        { _id: product.id },
        { $set: { ratingAverage: between(30, 50, 1) / 10, ratingCount: between(1, 120) } },
      );
      created++;
    }
  }

  console.log(`+ Đã tạo ${created} sản phẩm demo`);
  await mongoose.disconnect();
};

run().catch((error) => {
  console.error("Seed demo thất bại:", error.message, error.extra ? JSON.stringify(error.extra) : "");
  process.exit(1);
});
