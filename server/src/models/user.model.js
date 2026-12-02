import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
      default: null,
    },

    password: {
      type: String,
      required: function () {
        return this.loginMethod === "email";
      },
    },

    avatar: {
      type: String,
      default: null,
    },

    // public_id của ảnh trên Cloudinary (để xóa ảnh cũ khi đổi avatar).
    // null khi avatar đến từ Google hoặc chưa có avatar.
    avatarPublicId: {
      type: String,
      default: null,
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },

    loginMethod: {
      type: String,
      enum: ["email", "google"],
      default: "email",
    },

    googleId: {
      type: String,
      default: null,
    },

    isAccountVerify: {
      type: Boolean,
      default: false,
    },

    isBanned: {
      type: Boolean,
      default: false,
    },

    // Địa chỉ theo địa giới hành chính Việt Nam (API v2, sau sáp nhập): Tỉnh/Thành phố -> Phường/Xã.
    // Lưu cả code lẫn name: code để form chọn lại đúng, name để hiển thị không cần gọi API.
    address: {
      addressLine: { type: String, trim: true, default: null }, // Số nhà, tên đường

      province: {
        code: { type: String, default: null },
        name: { type: String, default: null },
      },

      ward: {
        code: { type: String, default: null },
        name: { type: String, default: null },
      },
    },
  },
  { timestamps: true },
);

export default mongoose.model("User", userSchema);
