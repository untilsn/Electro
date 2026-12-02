import { useState } from "react";
import toast from "react-hot-toast";
import { Link, useLocation } from "react-router-dom";

import Pagination from "@/components/common/Pagination";
import { useAppSelector } from "@/redux/hooks";
import { selectIsAuthenticated, selectUser } from "@/redux/slices/userSlice";
import { PATHS } from "@/routers/paths";
import type { ProductDetail, RatingSummary } from "@/types/shop";
import { getErrorMessage } from "@/utils/error";

import {
  useCreateReview,
  useDeleteReview,
  useReviewsQuery,
  useUpdateReview,
} from "../../hooks/useProductDetail";
import RatingSummaryPanel from "./RatingSummaryPanel";
import ReviewCard from "./ReviewCard";
import ReviewForm from "./ReviewForm";

const EMPTY_BREAKDOWN: RatingSummary["breakdown"] = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

const ReviewSkeleton = () => (
  <div aria-hidden="true" className="flex animate-pulse flex-col gap-6">
    {[0, 1, 2].map((index) => (
      <div key={index} className="flex gap-4">
        <div className="size-10 rounded-full bg-gray-200" />
        <div className="flex flex-1 flex-col gap-2">
          <div className="h-3 w-1/3 bg-gray-200" />
          <div className="h-3 w-full bg-gray-200" />
          <div className="h-3 w-2/3 bg-gray-200" />
        </div>
      </div>
    ))}
  </div>
);

/** Tab "Đánh giá": tổng quan theo sao, form viết đánh giá (cần đăng nhập), danh sách có lọc + phân trang. */
const ReviewsTab = ({ product }: { product: ProductDetail }) => {
  const location = useLocation();
  const profile = useAppSelector(selectUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const [page, setPage] = useState(1);
  const [rating, setRating] = useState<number | undefined>();
  const [formKey, setFormKey] = useState(0); // đổi key để xóa trắng form sau khi gửi

  const reviewsQuery = useReviewsQuery(product.slug, page, rating);
  const createReview = useCreateReview(product.slug);
  const updateReview = useUpdateReview(product.slug);
  const deleteReview = useDeleteReview(product.slug);

  const reviews = reviewsQuery.data?.data;
  const pagination = reviewsQuery.data?.pagination;
  const summary: RatingSummary = reviewsQuery.data?.summary ?? {
    ratingAverage: product.ratingAverage,
    ratingCount: product.ratingCount,
    breakdown: EMPTY_BREAKDOWN,
  };
  const busy = updateReview.isPending || deleteReview.isPending;

  const handleFilter = (value: number | undefined) => {
    setRating(value);
    setPage(1);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
      <RatingSummaryPanel summary={summary} selected={rating} onSelect={handleFilter} />

      <div className="flex min-w-0 flex-col gap-8">
        <section aria-labelledby="write-review" className="border border-border p-5">
          <h2 id="write-review" className="mb-3 text-lg font-semibold text-gray-800">
            Viết đánh giá của bạn
          </h2>

          {isAuthenticated ? (
            <ReviewForm
              key={formKey}
              submitLabel="Gửi đánh giá"
              pending={createReview.isPending}
              onSubmit={(input) =>
                createReview.mutate(input, {
                  onSuccess: () => {
                    toast.success("Cảm ơn bạn đã đánh giá!");
                    setFormKey((key) => key + 1);
                    handleFilter(undefined);
                  },
                  onError: (error) => toast.error(getErrorMessage(error)),
                })
              }
            />
          ) : (
            <p className="font-light text-gray-600">
              Vui lòng{" "}
              <Link
                to={PATHS.login}
                state={{ from: location }}
                className="font-medium text-primary-dark hover:underline"
              >
                đăng nhập
              </Link>{" "}
              để viết đánh giá.
            </p>
          )}
        </section>

        <section aria-label="Danh sách đánh giá" aria-busy={reviewsQuery.isFetching}>
          {reviewsQuery.isPending ? (
            <ReviewSkeleton />
          ) : reviewsQuery.isError && !reviews ? (
            <div className="flex flex-col items-start gap-2">
              <p className="text-gray-600">Không tải được đánh giá.</p>
              <button
                type="button"
                onClick={() => reviewsQuery.refetch()}
                className="text-sm font-medium text-primary-dark hover:underline"
              >
                Thử lại
              </button>
            </div>
          ) : !reviews?.length ? (
            <p className="font-light text-gray-500">
              {rating
                ? `Chưa có đánh giá ${rating} sao nào.`
                : "Chưa có đánh giá nào. Hãy là người đầu tiên đánh giá sản phẩm này!"}
            </p>
          ) : (
            <div className={reviewsQuery.isPlaceholderData ? "opacity-60 transition-opacity" : undefined}>
              {reviews.map((review) => {
                const isOwner = profile !== null && review.user.id === profile.id;

                return (
                  <ReviewCard
                    key={review.id}
                    review={review}
                    canEdit={isOwner}
                    canDelete={isOwner || profile?.role === "admin"}
                    busy={busy}
                    onUpdate={(input, done) =>
                      updateReview.mutate(
                        { id: review.id, ...input },
                        {
                          onSuccess: () => {
                            toast.success("Đã cập nhật đánh giá");
                            done();
                          },
                          onError: (error) => toast.error(getErrorMessage(error)),
                        },
                      )
                    }
                    onDelete={(done) =>
                      deleteReview.mutate(review.id, {
                        onSuccess: () => {
                          toast.success("Đã xóa đánh giá");
                          // Xóa đánh giá cuối của trang thì lùi về trang trước
                          if (reviews.length === 1 && page > 1) setPage(page - 1);
                          done();
                        },
                        onError: (error) => toast.error(getErrorMessage(error)),
                      })
                    }
                  />
                );
              })}
            </div>
          )}

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-6">
              <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default ReviewsTab;
