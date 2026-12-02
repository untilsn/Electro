import Cart from "../models/cart.model.js";
import Review from "../models/review.model.js";
import User from "../models/user.model.js";
import UserCoupon from "../models/userCoupon.model.js";
import Wishlist from "../models/wishlist.model.js";
import AppError from "../utils/error.util.js";
import { deleteImage, uploadImageBuffer } from "../utils/cloudinary.util.js";
import { comparePassword, hashPassword } from "../utils/hashPassword.util.js";
import { escapeRegex, rethrowDuplicate } from "../utils/mongo.util.js";

// Ảnh nằm ở <CLOUDINARY_BASE_FOLDER>/avatars (đặt CLOUDINARY_BASE_FOLDER=electro => electro/avatars)
const AVATAR_SUB_PATH = "avatars";
const AVATAR_SIZE = 512;

const findUserOrThrow = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError(404, "Không tìm thấy tài khoản.");
  return user;
};

const toPlace = (place) =>
  place?.code ? { code: place.code, name: place.name } : null;

/** Thông tin hồ sơ trả về cho client (tuyệt đối không kèm password) */
const toProfileResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone ?? "",
  avatar: user.avatar,
  role: user.role,
  loginMethod: user.loginMethod,
  createdAt: user.createdAt,
  address: {
    addressLine: user.address?.addressLine ?? "",
    province: toPlace(user.address?.province),
    ward: toPlace(user.address?.ward),
  },
});

export const getMyProfile = async (userId) =>
  toProfileResponse(await findUserOrThrow(userId));

/** Cập nhật tên, số điện thoại, địa chỉ. Email không được sửa. */
export const updateMyProfile = async (userId, { name, phone, address }) => {
  const user = await findUserOrThrow(userId);

  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone || null;

  if (address !== undefined) {
    // Gửi lên là ghi đè toàn bộ địa chỉ (form luôn gửi đủ 3 trường)
    user.address = {
      addressLine: address.addressLine || null,
      province: { code: address.province?.code ?? null, name: address.province?.name ?? null },
      ward: { code: address.ward?.code ?? null, name: address.ward?.name ?? null },
    };
  }

  await user.save();
  return toProfileResponse(user);
};

/**
 * Đổi avatar: upload ảnh mới (cắt vuông 512x512) -> lưu DB -> xóa ảnh cũ.
 * Mỗi lần upload dùng public_id có timestamp nên URL luôn mới (không dính cache ảnh cũ).
 * Avatar cũ lấy từ Google không có public_id nên không có gì để xóa.
 */
export const updateMyAvatar = async (userId, file) => {
  const user = await findUserOrThrow(userId);
  const oldPublicId = user.avatarPublicId;

  let uploaded;
  try {
    uploaded = await uploadImageBuffer(
      file.buffer,
      `${AVATAR_SUB_PATH}/${user._id}-${Date.now()}`,
      {
        transformation: [
          { width: AVATAR_SIZE, height: AVATAR_SIZE, crop: "fill", gravity: "auto" },
        ],
      },
    );
  } catch (error) {
    console.error("Upload avatar lên Cloudinary thất bại:", error);
    throw new AppError(502, "Không thể tải ảnh lên, vui lòng thử lại sau.");
  }

  user.avatar = uploaded.secure_url;
  user.avatarPublicId = uploaded.public_id;

  try {
    await user.save();
  } catch (error) {
    // Lưu DB lỗi -> dọn ảnh vừa upload để không để rác trên Cloudinary
    await deleteImage(uploaded.public_id).catch(() => {});
    throw error;
  }

  if (oldPublicId && oldPublicId !== uploaded.public_id) {
    // Không chặn phản hồi: xóa ảnh cũ lỗi chỉ để lại 1 ảnh rác, không ảnh hưởng người dùng
    deleteImage(oldPublicId).catch((error) =>
      console.error("Xóa avatar cũ trên Cloudinary thất bại:", error),
    );
  }

  return toProfileResponse(user);
};

/**
 * Đổi mật khẩu (chỉ tài khoản đăng nhập bằng email).
 * Sai mật khẩu hiện tại trả 400 (không phải 401, vì client sẽ hiểu 401 là hết phiên và thử refresh token).
 */
export const changeMyPassword = async (userId, { currentPassword, newPassword }) => {
  const user = await findUserOrThrow(userId);

  if (user.loginMethod !== "email" || !user.password) {
    throw new AppError(
      400,
      "Tài khoản đăng nhập bằng Google không có mật khẩu để thay đổi.",
      { code: "USE_GOOGLE_LOGIN" },
    );
  }

  const isMatch = await comparePassword(currentPassword, user.password);
  if (!isMatch) {
    throw new AppError(400, "Mật khẩu hiện tại không đúng.", {
      errors: { currentPassword: "Mật khẩu hiện tại không đúng" },
    });
  }

  user.password = await hashPassword(newPassword);
  await user.save();

  return { success: true };
};

// ---------------------------------------------------------------- Admin

const ADMIN_USER_FIELDS = "-password -avatarPublicId -googleId";

/**
 * Hồ sơ người dùng trả cho trang quản trị (không kèm password / googleId).
 * `counts`: reviewCount luôn có (để biết người dùng có xóa được không);
 * wishlistCount / couponCount chỉ có ở API chi tiết.
 */
const toAdminUserResponse = (user, counts = { reviewCount: 0 }) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone ?? "",
  avatar: user.avatar,
  role: user.role,
  loginMethod: user.loginMethod,
  isAccountVerify: user.isAccountVerify,
  isBanned: user.isBanned,
  address: {
    addressLine: user.address?.addressLine ?? "",
    province: toPlace(user.address?.province),
    ward: toPlace(user.address?.ward),
  },
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
  ...counts,
});

/** Số liệu hoạt động của một người dùng (đánh giá, yêu thích, mã giảm giá đã nhận) */
const getUserCounts = async (userId) => {
  const [reviewCount, wishlistCount, couponCount] = await Promise.all([
    Review.countDocuments({ user: userId }),
    Wishlist.countDocuments({ user: userId }),
    UserCoupon.countDocuments({ user: userId }),
  ]);
  return { reviewCount, wishlistCount, couponCount };
};

/** Đếm đánh giá theo từng người dùng trong 1 lần truy vấn: Map<userId, số đánh giá>. */
const getReviewCountMap = async (ids) => {
  if (ids.length === 0) return new Map();
  const rows = await Review.aggregate([
    { $match: { user: { $in: ids } } },
    { $group: { _id: "$user", count: { $sum: 1 } } },
  ]);
  return new Map(rows.map((row) => [String(row._id), row.count]));
};

const assertNotSelf = (actorId, targetId, message) => {
  if (String(actorId) === String(targetId)) throw new AppError(400, message);
};

export const getAdminUsers = async (query) => {
  const { page, limit, search, role, isBanned, sortBy, sortOrder } = query;

  const filter = {};
  if (role) filter.role = role;
  if (typeof isBanned === "boolean") filter.isBanned = isBanned;
  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  const direction = sortOrder === "asc" ? 1 : -1;
  // sắp xếp phụ theo _id để thứ tự ổn định khi trùng giá trị (vd nhiều người cùng vai trò)
  const sort = { [sortBy]: direction, _id: direction };

  const [items, total, totalAll, totalBanned, totalAdmin] = await Promise.all([
    User.find(filter)
      .select(ADMIN_USER_FIELDS)
      .collation({ locale: "vi" })
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
    User.countDocuments({}),
    User.countDocuments({ isBanned: true }),
    User.countDocuments({ role: "admin" }),
  ]);

  const reviewCounts = await getReviewCountMap(items.map((user) => user._id));

  return {
    items: items.map((user) =>
      toAdminUserResponse(user, {
        reviewCount: reviewCounts.get(String(user._id)) ?? 0,
      }),
    ),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    // Số liệu toàn bộ người dùng (không phụ thuộc bộ lọc) cho các tab trạng thái
    summary: {
      total: totalAll,
      active: totalAll - totalBanned,
      banned: totalBanned,
      admins: totalAdmin,
    },
  };
};

export const getAdminUserById = async (id) => {
  const user = await User.findById(id).select(ADMIN_USER_FIELDS);
  if (!user) throw new AppError(404, "Không tìm thấy người dùng.");
  return toAdminUserResponse(user, await getUserCounts(user._id));
};

/** Admin tạo tài khoản: đã xác minh sẵn nên đăng nhập được ngay, không cần OTP */
export const createUserByAdmin = async ({ name, email, phone, password, role }) => {
  if (await User.exists({ email })) {
    throw new AppError(409, "Email đã được sử dụng.", {
      errors: { email: "Email đã được sử dụng" },
    });
  }

  try {
    const user = await User.create({
      name,
      email,
      phone: phone || null,
      password: await hashPassword(password),
      role,
      loginMethod: "email",
      isAccountVerify: true,
    });
    return toAdminUserResponse(user);
  } catch (error) {
    rethrowDuplicate(error, "Email đã được sử dụng.");
  }
};

/** Sửa tên, số điện thoại; có `password` thì đặt lại mật khẩu (chỉ tài khoản đăng nhập bằng email) */
export const updateUserByAdmin = async (id, { name, phone, password }) => {
  const user = await User.findById(id);
  if (!user) throw new AppError(404, "Không tìm thấy người dùng.");

  if (password !== undefined) {
    if (user.loginMethod !== "email") {
      throw new AppError(
        400,
        "Tài khoản đăng nhập bằng Google không có mật khẩu để đặt lại.",
        { errors: { password: "Tài khoản Google không có mật khẩu" } },
      );
    }
    user.password = await hashPassword(password);
  }
  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone || null;

  await user.save();
  return toAdminUserResponse(user, await getUserCounts(user._id));
};

/**
 * Khóa / mở khóa. Bị khóa là mất phiên ngay (authenticate và refresh token đều kiểm tra isBanned).
 * Không tự khóa mình và không khóa tài khoản quản trị (hạ quyền trước nếu thật sự cần).
 */
export const setUserBanned = async (actorId, id, isBanned) => {
  assertNotSelf(actorId, id, "Bạn không thể tự khóa tài khoản của chính mình.");

  const user = await User.findById(id);
  if (!user) throw new AppError(404, "Không tìm thấy người dùng.");

  if (isBanned && user.role === "admin") {
    throw new AppError(
      400,
      "Không thể khóa tài khoản quản trị. Hãy chuyển về vai trò người dùng trước.",
    );
  }

  user.isBanned = isBanned;
  await user.save();
  return toAdminUserResponse(user, await getUserCounts(user._id));
};

export const setUserRole = async (actorId, id, role) => {
  assertNotSelf(actorId, id, "Bạn không thể tự đổi vai trò của chính mình.");

  const user = await User.findById(id);
  if (!user) throw new AppError(404, "Không tìm thấy người dùng.");

  if (role === "admin" && user.isBanned) {
    throw new AppError(
      400,
      "Tài khoản đang bị khóa. Hãy mở khóa trước khi cấp quyền quản trị.",
    );
  }

  user.role = role;
  await user.save();
  return toAdminUserResponse(user, await getUserCounts(user._id));
};

/**
 * Xóa vĩnh viễn. Người dùng đã có đánh giá thì không xóa (làm mất dữ liệu đánh giá sản phẩm)
 * -> nên khóa tài khoản. Cũng không xóa chính mình hoặc tài khoản quản trị.
 * Dọn kèm giỏ hàng, danh sách yêu thích, mã giảm giá đã nhận và ảnh đại diện trên Cloudinary.
 */
export const deleteUserByAdmin = async (actorId, id) => {
  assertNotSelf(actorId, id, "Bạn không thể tự xóa tài khoản của chính mình.");

  const user = await User.findById(id);
  if (!user) throw new AppError(404, "Không tìm thấy người dùng.");

  if (user.role === "admin") {
    throw new AppError(
      400,
      "Không thể xóa tài khoản quản trị. Hãy chuyển về vai trò người dùng trước.",
    );
  }

  const reviewCount = await Review.countDocuments({ user: user._id });
  if (reviewCount > 0) {
    throw new AppError(
      409,
      `Người dùng đã có ${reviewCount} đánh giá sản phẩm nên không thể xóa. Hãy khóa tài khoản thay vì xóa.`,
    );
  }

  await Promise.all([
    Cart.deleteMany({ user: user._id }),
    Wishlist.deleteMany({ user: user._id }),
    UserCoupon.deleteMany({ user: user._id }),
  ]);
  await user.deleteOne();

  if (user.avatarPublicId) {
    deleteImage(user.avatarPublicId).catch((error) =>
      console.error("Xóa avatar trên Cloudinary thất bại:", error),
    );
  }
};
