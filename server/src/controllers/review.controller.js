import {
  createReview,
  deleteReview,
  getProductReviews,
  updateReview,
} from "../services/review.service.js";

export const getProductReviewsController = async (req, res, next) => {
  try {
    const { items, pagination, summary } = await getProductReviews(
      req.params.slug,
      req.validated.query,
    );

    return res.status(200).json({
      success: true,
      data: items,
      pagination,
      summary,
    });
  } catch (error) {
    next(error);
  }
};

export const createReviewController = async (req, res, next) => {
  try {
    const review = await createReview(req.user, req.params.slug, req.body);

    return res.status(201).json({
      success: true,
      message: "Cảm ơn bạn đã đánh giá!",
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

export const updateReviewController = async (req, res, next) => {
  try {
    const review = await updateReview(req.user, req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Cập nhật đánh giá thành công!",
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteReviewController = async (req, res, next) => {
  try {
    await deleteReview(req.user, req.params.id);

    return res.status(200).json({
      success: true,
      message: "Xóa đánh giá thành công!",
    });
  } catch (error) {
    next(error);
  }
};
