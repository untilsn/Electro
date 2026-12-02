import bcrypt from "bcryptjs";
import config from "../config/env.config.js";

export const hashPassword = async (password, saltRounds = null) => {
  try {
    const rounds = saltRounds || Number(config.SALT_ROUNDS) || 10;

    if (!password) {
      throw new Error("Password không được để trống");
    }

    const salt = await bcrypt.genSalt(rounds);
    const hashedPassword = await bcrypt.hash(password, salt);

    return hashedPassword;
  } catch (error) {
    console.error("Lỗi hash password:", error.message);
    throw new Error("Không thể hash mật khẩu. Vui lòng thử lại.");
  }
};

export const comparePassword = async (plainPassword, hashedPassword) => {
  try {
    return await bcrypt.compare(plainPassword, hashedPassword);
  } catch (error) {
    console.error("Lỗi so sánh password:", error.message);
    return false;
  }
};
