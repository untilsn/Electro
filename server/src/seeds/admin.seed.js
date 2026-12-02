import mongoose from "mongoose";
import connectDB from "../config/database.config.js";
import User from "../models/user.model.js";
import { hashPassword } from "../utils/hashPassword.util.js";
import { password as passwordSchema } from "../validators/auth.validator.js";

/**
 * Tạo (hoặc nâng quyền) tài khoản admin – admin không có chức năng đăng ký nên tạo bằng seed.
 *
 * Khai báo trong .env của server:
 *   ADMIN_EMAIL=admin@electro.vn
 *   ADMIN_PASSWORD=Admin12345      (>= 8 ký tự, có chữ và số)
 *   ADMIN_NAME=Quản trị viên        (không bắt buộc)
 *
 * Chạy: pnpm seed:admin
 * Đặt lại mật khẩu cho admin đã có: pnpm seed:admin -- --reset-password
 */
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const name = process.env.ADMIN_NAME?.trim() || "Quản trị viên";
const resetPassword = process.argv.includes("--reset-password");

const fail = (message) => {
  console.error(`✗ ${message}`);
  process.exit(1);
};

const run = async () => {
  if (!email || !password) {
    fail("Thiếu ADMIN_EMAIL hoặc ADMIN_PASSWORD trong file .env");
  }

  const { error } = passwordSchema.validate(password);
  if (error) fail(`ADMIN_PASSWORD không hợp lệ: ${error.details[0].message}`);

  await connectDB();

  const user = await User.findOne({ email });

  if (!user) {
    await User.create({
      name,
      email,
      password: await hashPassword(password),
      role: "admin",
      loginMethod: "email",
      isAccountVerify: true,
    });
    console.log(`+ Đã tạo admin: ${email}`);
  } else if (user.loginMethod !== "email") {
    // Admin chỉ đăng nhập bằng email + mật khẩu; tài khoản Google không có mật khẩu
    fail(`${email} là tài khoản Google, không thể làm admin. Hãy dùng email khác.`);
  } else {
    user.role = "admin";
    user.isAccountVerify = true;
    user.isBanned = false;
    if (resetPassword) user.password = await hashPassword(password);
    await user.save();
    console.log(
      `~ Đã nâng quyền admin cho: ${email}${resetPassword ? " (đã đặt lại mật khẩu)" : ""}`,
    );
  }

  await mongoose.disconnect();
};

run().catch((error) => {
  console.error("Seed admin thất bại:", error);
  process.exit(1);
});
