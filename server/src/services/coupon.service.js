import Coupon, { COLLECTABLE_CAMPAIGNS } from "../models/coupon.model.js";
import UserCoupon from "../models/userCoupon.model.js";
import AppError from "../utils/error.util.js";
import { escapeRegex, rethrowDuplicate } from "../utils/mongo.util.js";

const moneyFormatter = new Intl.NumberFormat("vi-VN");
const formatMoney = (value) => `${moneyFormatter.format(value)}đ`;

const invalid = (message) => new AppError(400, message, { code: "COUPON_INVALID" });

/* =========================================================
   Quy tắc dùng chung
   ========================================================= */

/** Số tiền được giảm cho giá trị hàng `subtotal` (không bao giờ vượt quá subtotal). */
export const calculateDiscount = (coupon, subtotal) => {
  let discount = Math.round((subtotal * coupon.discountValue) / 100);
  if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  return Math.min(discount, subtotal);
};

/**
 * Vì sao mã không còn dùng/nhận được (null = vẫn còn hiệu lực).
 * Chưa đến `startAt` không tính là "hết": mã vẫn còn, chỉ là chưa tới giờ.
 */
export const getUnavailableReason = (coupon, now = new Date()) => {
  if (!coupon.isActive) return "disabled";
  if (coupon.endAt && coupon.endAt < now) return "expired";
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) return "exhausted";
  return null;
};

const isNotStarted = (coupon, now) => Boolean(coupon.startAt && coupon.startAt > now);

/** Phần thông tin mã trả cho client (không lộ usedCount / usageLimit, chỉ số lượt còn lại). */
const toCouponInfo = (coupon) => ({
  id: coupon._id,
  code: coupon.code,
  description: coupon.description,
  campaignType: coupon.campaignType,
  discountValue: coupon.discountValue,
  maxDiscount: coupon.maxDiscount,
  minOrderValue: coupon.minOrderValue,
  startAt: coupon.startAt,
  endAt: coupon.endAt,
  remaining:
    coupon.usageLimit === null ? null : Math.max(coupon.usageLimit - coupon.usedCount, 0),
});

/* =========================================================
   Áp mã vào giỏ hàng
   ========================================================= */

/**
 * Kiểm tra `userId` có dùng được mã `code` cho giá trị hàng `subtotal` không.
 * Mã phải nằm trong ví của người dùng (đã nhận) và chưa dùng.
 * Hợp lệ -> { coupon, userCoupon, discount }; không hợp lệ -> ném AppError(400) kèm lý do cụ thể.
 */
export const validateCoupon = async (code, subtotal, userId, now = new Date()) => {
  const coupon = await Coupon.findOne({ code: String(code).trim().toUpperCase() });
  const userCoupon = coupon ? await UserCoupon.findOne({ user: userId, coupon: coupon._id }) : null;

  // Cùng một thông báo cho "không có mã" và "chưa nhận" để không dò được mã riêng tư
  if (!coupon || !userCoupon || !coupon.isActive) {
    throw invalid(
      "Mã giảm giá không tồn tại hoặc bạn chưa sở hữu mã này. Hãy nhận mã ở trang Mã giảm giá.",
    );
  }
  if (userCoupon.status === "used") throw invalid("Bạn đã sử dụng mã này rồi.");
  if (isNotStarted(coupon, now)) throw invalid("Mã giảm giá chưa đến thời gian áp dụng.");

  const reason = getUnavailableReason(coupon, now);
  if (reason === "expired") throw invalid("Mã giảm giá đã hết hạn.");
  if (reason === "exhausted") throw invalid("Mã giảm giá đã hết lượt sử dụng.");

  if (subtotal < coupon.minOrderValue) {
    throw invalid(
      `Đơn hàng cần đạt tối thiểu ${formatMoney(coupon.minOrderValue)} để dùng mã này.`,
    );
  }

  return { coupon, userCoupon, discount: calculateDiscount(coupon, subtotal) };
};

/**
 * Dùng mã cho một đơn hàng: đánh dấu ví đã dùng và tăng usedCount.
 * GỌI KHI ĐƠN HÀNG ĐƯỢC TẠO THÀNH CÔNG (order.service chưa có nên chưa được gọi ở đâu).
 * Không dùng transaction (DB đơn lẻ không hỗ trợ) nên làm theo 2 bước nguyên tử + hoàn lại nếu bước 2 thất bại.
 */
export const redeemCoupon = async ({ userId, code, subtotal, orderId = null }) => {
  const { coupon, userCoupon, discount } = await validateCoupon(code, subtotal, userId);

  // Bước 1: chỉ một request thắng được việc chuyển available -> used (chặn dùng 2 lần cùng lúc)
  const claimed = await UserCoupon.findOneAndUpdate(
    { _id: userCoupon._id, status: "available" },
    { $set: { status: "used", usedAt: new Date(), order: orderId } },
  );
  if (!claimed) throw invalid("Bạn đã sử dụng mã này rồi.");

  // Bước 2: tăng lượt dùng nếu còn lượt (kiểm tra và tăng trong cùng một lệnh)
  const counted = await Coupon.findOneAndUpdate(
    {
      _id: coupon._id,
      isActive: true,
      $or: [{ usageLimit: null }, { $expr: { $lt: ["$usedCount", "$usageLimit"] } }],
    },
    { $inc: { usedCount: 1 } },
  );
  if (!counted) {
    await UserCoupon.updateOne(
      { _id: userCoupon._id },
      { $set: { status: "available", usedAt: null, order: null } },
    );
    throw invalid("Mã giảm giá đã hết lượt sử dụng.");
  }

  return { coupon, discount };
};

/**
 * Trả lại mã cho người dùng khi đơn đã dùng mã bị hủy: ví mã về "available" và giảm usedCount.
 * Chỉ trả nếu mã đang gắn đúng với đơn đó (gọi lại nhiều lần cũng không trả hai lần).
 * Mã có thể đã hết hạn - lúc dùng lại validateCoupon sẽ kiểm tra như bình thường.
 */
export const releaseCoupon = async ({ userId, code, orderId }) => {
  const coupon = await Coupon.findOne({ code: String(code).trim().toUpperCase() });
  if (!coupon) return;

  const restored = await UserCoupon.findOneAndUpdate(
    { user: userId, coupon: coupon._id, status: "used", order: orderId },
    { $set: { status: "available", usedAt: null, order: null } },
  );

  if (restored) {
    await Coupon.updateOne({ _id: coupon._id, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } });
  }
};

/* =========================================================
   Nhận mã
   ========================================================= */

/**
 * Tặng cho `userId` mọi mã đang hiệu lực của một chương trình (welcome, appreciation).
 * Idempotent: gọi lại nhiều lần không tạo trùng (unique index + upsert). Trả về số mã mới được tặng.
 */
const grantCampaignCoupons = async (userId, campaignType, now = new Date()) => {
  const candidates = await Coupon.find({
    campaignType,
    isActive: true,
    $and: [
      { $or: [{ startAt: null }, { startAt: { $lte: now } }] },
      { $or: [{ endAt: null }, { endAt: { $gte: now } }] },
    ],
  });

  const grantable = candidates.filter((coupon) => getUnavailableReason(coupon, now) === null);
  if (grantable.length === 0) return 0;

  try {
    const result = await UserCoupon.bulkWrite(
      grantable.map((coupon) => ({
        updateOne: {
          filter: { user: userId, coupon: coupon._id },
          update: {
            $setOnInsert: {
              user: userId,
              coupon: coupon._id,
              source: "auto",
              status: "available",
              usedAt: null,
              order: null,
            },
          },
          upsert: true,
        },
      })),
    );
    return result.upsertedCount;
  } catch (error) {
    if (error?.code === 11000) return 0; // hai request cùng tặng một lúc: người đến sau bỏ qua
    throw error;
  }
};

/** Việc tặng mã không bao giờ được làm hỏng luồng chính (đăng ký, đặt hàng): lỗi chỉ được ghi log. */
const safeGrant = async (userId, campaignType) => {
  try {
    return await grantCampaignCoupons(userId, campaignType);
  } catch (error) {
    console.error(`Tặng mã "${campaignType}" cho user ${userId} thất bại:`, error);
    return 0;
  }
};

/** Gọi sau khi tài khoản được xác minh (email OTP) hoặc vừa tạo bằng Google. */
export const grantWelcomeCoupons = (userId) => safeGrant(userId, "welcome");

/**
 * Gọi khi đơn hàng ĐẦU TIÊN của người dùng thành công (order.service chưa có nên chưa được gọi).
 * Nơi gọi tự xác định đó có phải đơn đầu tiên không; gọi lại cũng không bị tặng trùng.
 */
export const grantAppreciationCoupons = (userId) => safeGrant(userId, "appreciation");

/** Người dùng tự nhận mã (shopping / big_order / flash_sale). */
export const collectCoupon = async (userId, couponId, now = new Date()) => {
  const coupon = await Coupon.findOne({
    _id: couponId,
    isActive: true,
    isPublic: true,
    campaignType: { $in: COLLECTABLE_CAMPAIGNS },
  });
  if (!coupon) throw new AppError(404, "Mã giảm giá không tồn tại hoặc đã ngừng phát hành.");

  const reason = getUnavailableReason(coupon, now);
  if (reason === "expired") throw new AppError(400, "Mã giảm giá đã hết hạn.");
  if (reason === "exhausted") throw new AppError(400, "Mã giảm giá đã hết lượt.");
  if (isNotStarted(coupon, now)) throw new AppError(400, "Mã giảm giá chưa đến thời gian nhận.");

  let userCoupon;
  try {
    userCoupon = await UserCoupon.create({ user: userId, coupon: coupon._id, source: "collected" });
  } catch (error) {
    rethrowDuplicate(error, "Bạn đã nhận mã này rồi.");
  }

  return toWalletItem(userCoupon, coupon, now);
};

/* =========================================================
   Đọc dữ liệu cho client
   ========================================================= */

/** Mã đang phát công khai (còn hạn). Mã hết lượt vẫn hiện để client báo "Hết lượt". */
export const getPublicCoupons = async (now = new Date()) => {
  const coupons = await Coupon.find({
    isActive: true,
    isPublic: true,
    campaignType: { $in: COLLECTABLE_CAMPAIGNS },
    $or: [{ endAt: null }, { endAt: { $gte: now } }],
  }).limit(100);

  // Sắp hết hạn trước (không hạn = cuối), cùng hạn thì mã giảm nhiều hơn lên trước
  const endTime = (coupon) => (coupon.endAt ? coupon.endAt.getTime() : Infinity);
  coupons.sort((a, b) => endTime(a) - endTime(b) || b.discountValue - a.discountValue);

  return coupons.map(toCouponInfo);
};

/** available | used | expired (expired gồm hết hạn, hết lượt, bị admin tắt: xem `reason`) */
const toWalletItem = (userCoupon, coupon, now) => {
  const reason = getUnavailableReason(coupon, now);
  const status = userCoupon.status === "used" ? "used" : reason ? "expired" : "available";

  return {
    id: userCoupon._id,
    status,
    reason: status === "expired" ? reason : null,
    source: userCoupon.source,
    receivedAt: userCoupon.createdAt,
    usedAt: userCoupon.usedAt,
    coupon: toCouponInfo(coupon),
  };
};

/** Toàn bộ ví mã của người dùng, mới nhận lên trước. */
export const getMyCoupons = async (userId, now = new Date()) => {
  const items = await UserCoupon.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(200)
    .populate("coupon");

  return items
    .filter((item) => item.coupon) // mã đã bị xóa khỏi hệ thống
    .map((item) => toWalletItem(item, item.coupon, now));
};

/** ID các mã người dùng đã sở hữu: để trang công khai đánh dấu "Đã nhận". */
export const getMyCouponIds = async (userId) => {
  const items = await UserCoupon.find({ user: userId }).select("coupon").limit(200);
  return items.map((item) => item.coupon);
};

/* =========================================================
   Admin
   ========================================================= */

const DUPLICATE_MESSAGE = "Mã giảm giá này đã tồn tại.";

const findByIdOrThrow = async (id) => {
  const coupon = await Coupon.findById(id);
  if (!coupon) throw new AppError(404, "Không tìm thấy mã giảm giá.");
  return coupon;
};

export const getAdminCoupons = async ({
  page,
  limit,
  search,
  campaignType,
  isActive,
  sortBy = "createdAt",
  sortOrder = "desc",
}) => {
  const filter = {};
  if (typeof isActive === "boolean") filter.isActive = isActive;
  if (campaignType) filter.campaignType = campaignType;
  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [{ code: regex }, { description: regex }];
  }

  const direction = sortOrder === "asc" ? 1 : -1;
  // sắp xếp phụ theo ngày tạo để thứ tự ổn định khi trùng giá trị
  const sort = { [sortBy]: direction, ...(sortBy !== "createdAt" && { createdAt: -1 }) };

  const [items, total, totalAll, totalActive] = await Promise.all([
    Coupon.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Coupon.countDocuments(filter),
    Coupon.countDocuments({}),
    Coupon.countDocuments({ isActive: true }),
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    // Số liệu toàn bộ mã (không phụ thuộc bộ lọc) cho các tab trạng thái
    summary: { total: totalAll, active: totalActive, inactive: totalAll - totalActive },
  };
};

export const getCouponById = async (id) => findByIdOrThrow(id);

export const createCoupon = async (data) => {
  try {
    return await Coupon.create(data);
  } catch (error) {
    rethrowDuplicate(error, DUPLICATE_MESSAGE);
  }
};

export const updateCoupon = async (id, data) => {
  const coupon = await findByIdOrThrow(id);
  coupon.set(data);

  // Kiểm tra lại quan hệ giữa các trường sau khi gộp dữ liệu mới vào mã cũ
  if (coupon.startAt && coupon.endAt && coupon.endAt <= coupon.startAt) {
    throw new AppError(400, "Dữ liệu không hợp lệ", {
      errors: { endAt: "Ngày kết thúc phải sau ngày bắt đầu" },
    });
  }
  if (coupon.usageLimit !== null && coupon.usageLimit < coupon.usedCount) {
    throw new AppError(400, "Dữ liệu không hợp lệ", {
      errors: { usageLimit: `Mã đã được dùng ${coupon.usedCount} lượt, giới hạn không thể thấp hơn` },
    });
  }

  try {
    return await coupon.save();
  } catch (error) {
    rethrowDuplicate(error, DUPLICATE_MESSAGE);
  }
};

export const setCouponStatus = async (id, isActive) => {
  const coupon = await findByIdOrThrow(id);
  coupon.isActive = isActive;
  return coupon.save();
};
