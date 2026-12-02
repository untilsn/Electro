import Product from "../models/product.model.js";
import Review from "../models/review.model.js";
import AppError from "../utils/error.util.js";

const USER_FIELDS = "name avatar";

const findActiveProductOrThrow = async (slug) => {
  const product = await Product.findOne({ slug, isActive: true }).select("_id");
  if (!product) throw new AppError(404, "Không tìm thấy sản phẩm.");
  return product;
};

const findReviewOrThrow = async (id) => {
  const review = await Review.findById(id);
  if (!review) throw new AppError(404, "Không tìm thấy đánh giá.");
  return review;
};

/** Tính lại ratingAverage / ratingCount của sản phẩm từ bảng Review. */
export const recalculateRating = async (productId) => {
  const [stats] = await Review.aggregate([
    { $match: { product: productId } },
    { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);

  await Product.updateOne(
    { _id: productId },
    {
      $set: {
        ratingAverage: stats ? Math.round(stats.average * 10) / 10 : 0,
        ratingCount: stats?.count ?? 0,
      },
    },
  );
};

export const getProductReviews = async (slug, { page, limit, rating }) => {
  const product = await findActiveProductOrThrow(slug);

  const filter = { product: product._id, ...(rating && { rating }) };

  const [items, total, grouped, productStats] = await Promise.all([
    Review.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user", USER_FIELDS),
    Review.countDocuments(filter),
    Review.aggregate([
      { $match: { product: product._id } },
      { $group: { _id: "$rating", count: { $sum: 1 } } },
    ]),
    Product.findById(product._id).select("ratingAverage ratingCount").lean(),
  ]);

  const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  for (const row of grouped) breakdown[row._id] = row.count;

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    summary: {
      ratingAverage: productStats.ratingAverage,
      ratingCount: productStats.ratingCount,
      breakdown,
    },
  };
};

export const createReview = async (user, slug, data) => {
  const product = await findActiveProductOrThrow(slug);

  // TODO: khi có Order, chỉ cho người đã mua sản phẩm đánh giá (và đánh dấu "đã mua hàng").
  let review;
  try {
    review = await Review.create({ ...data, product: product._id, user: user._id });
  } catch (error) {
    if (error?.code === 11000) {
      throw new AppError(409, "Bạn đã đánh giá sản phẩm này rồi.");
    }
    throw error;
  }

  await recalculateRating(product._id);
  return review.populate("user", USER_FIELDS);
};

export const updateReview = async (user, reviewId, data) => {
  const review = await findReviewOrThrow(reviewId);
  if (String(review.user) !== String(user._id)) {
    throw new AppError(403, "Bạn chỉ được sửa đánh giá của chính mình.");
  }

  review.set(data);
  await review.save();
  await recalculateRating(review.product);
  return review.populate("user", USER_FIELDS);
};

/** Người viết hoặc admin được xóa. */
export const deleteReview = async (user, reviewId) => {
  const review = await findReviewOrThrow(reviewId);
  const isOwner = String(review.user) === String(user._id);
  if (!isOwner && user.role !== "admin") {
    throw new AppError(403, "Bạn không có quyền xóa đánh giá này.");
  }

  await review.deleteOne();
  await recalculateRating(review.product);
};
