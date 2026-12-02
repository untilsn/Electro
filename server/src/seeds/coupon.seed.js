import mongoose from "mongoose";
import connectDB from "../config/database.config.js";
import Coupon from "../models/coupon.model.js";

/**
 * Seed vài mã giảm giá mẫu cho đủ 5 chương trình.
 * Chạy: pnpm seed:coupon (hoặc npm run seed:coupon)
 *
 * - Mã đã tồn tại (theo code) được giữ nguyên, không ghi đè.
 * - Mã cũ của schema trước (không có campaignType, dùng discountType/startsAt/expiresAt) bị xóa để tạo lại đúng schema mới.
 */
const DAY = 24 * 60 * 60 * 1000;
const inDays = (days) => new Date(Date.now() + days * DAY);

const COUPONS = [
  {
    code: "WELCOME10",
    campaignType: "welcome",
    description: "Quà chào mừng thành viên mới",
    discountValue: 10,
    maxDiscount: 200_000,
    minOrderValue: 500_000,
    isPublic: false,
  },
  {
    code: "THANKYOU15",
    campaignType: "appreciation",
    description: "Cảm ơn bạn đã mua đơn hàng đầu tiên",
    discountValue: 15,
    maxDiscount: 300_000,
    minOrderValue: 500_000,
    isPublic: false,
  },
  {
    code: "SHOP5",
    campaignType: "shopping",
    description: "Giảm nhẹ cho mọi đơn mua sắm",
    discountValue: 5,
    maxDiscount: 100_000,
    minOrderValue: 300_000,
    endAt: inDays(60),
  },
  {
    code: "SHOP10",
    campaignType: "shopping",
    description: "Mua sắm thả ga, giảm sâu hơn",
    discountValue: 10,
    maxDiscount: 300_000,
    minOrderValue: 1_000_000,
    endAt: inDays(30),
  },
  {
    code: "BIG10",
    campaignType: "big_order",
    description: "Dành cho đơn hàng giá trị lớn",
    discountValue: 10,
    maxDiscount: 2_000_000,
    minOrderValue: 15_000_000,
    endAt: inDays(30),
  },
  {
    code: "FLASH20",
    campaignType: "flash_sale",
    description: "Flash sale: số lượng có hạn",
    discountValue: 20,
    maxDiscount: 500_000,
    minOrderValue: 2_000_000,
    usageLimit: 100,
    endAt: inDays(3),
  },
];

const run = async () => {
  await connectDB();

  const removed = await Coupon.deleteMany({ campaignType: { $exists: false } });
  if (removed.deletedCount > 0) {
    console.log(`- Đã xóa ${removed.deletedCount} mã cũ (schema cũ)`);
  }

  await Coupon.init(); // đảm bảo các index (unique) đã được tạo

  for (const data of COUPONS) {
    const exists = await Coupon.exists({ code: data.code });
    if (exists) {
      console.log(`- Bỏ qua (đã tồn tại): ${data.code}`);
      continue;
    }
    await Coupon.create(data);
    console.log(`+ Đã tạo: ${data.code}`);
  }

  await mongoose.disconnect();
};

run().catch((error) => {
  console.error("Seed coupon thất bại:", error);
  process.exit(1);
});
