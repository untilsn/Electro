import { useState } from "react";

import RatingStars from "@/components/common/RatingStars";
import { Button } from "@/components/ui/button";
import type { ReviewInput, ReviewItem } from "@/types/shop";
import { formatDate } from "@/utils/date";

import ReviewForm from "./ReviewForm";

interface ReviewCardProps {
  review: ReviewItem;
  canEdit: boolean;
  canDelete: boolean;
  busy: boolean;
  onUpdate: (input: ReviewInput, done: () => void) => void;
  onDelete: (done: () => void) => void;
}

const Avatar = ({ name, src }: { name: string; src: string | null }) =>
  src ? (
    <img src={src} alt="" className="size-10 shrink-0 rounded-full object-cover" />
  ) : (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-base font-semibold text-primary-dark"
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );

/** Một đánh giá. Người viết được sửa / xóa; admin chỉ được xóa (xóa phải bấm xác nhận). */
const ReviewCard = ({ review, canEdit, canDelete, busy, onUpdate, onDelete }: ReviewCardProps) => {
  const [mode, setMode] = useState<"view" | "edit" | "confirm-delete">("view");
  const edited = review.updatedAt !== review.createdAt;

  return (
    <article className="flex gap-4 border-b border-border py-5 first:pt-0 last:border-b-0">
      <Avatar name={review.user.name} src={review.user.avatar} />

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="text-sm font-semibold text-gray-800">{review.user.name}</h3>
          <RatingStars rating={review.rating} />
          <time dateTime={review.createdAt} className="text-xs font-light text-gray-500">
            {formatDate(review.createdAt)}
            {edited && " (đã chỉnh sửa)"}
          </time>
        </div>

        {mode === "edit" ? (
          <div className="mt-3">
            <ReviewForm
              initial={{ rating: review.rating, comment: review.comment }}
              submitLabel="Lưu thay đổi"
              pending={busy}
              onSubmit={(input) => onUpdate(input, () => setMode("view"))}
              onCancel={() => setMode("view")}
            />
          </div>
        ) : (
          <>
            {review.comment && (
              <p className="text-sm leading-6 font-light whitespace-pre-line text-gray-600">{review.comment}</p>
            )}

            {(canEdit || canDelete) && (
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                {mode === "confirm-delete" ? (
                  <>
                    <span className="font-light text-gray-600">Xóa đánh giá này?</span>
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      disabled={busy}
                      onClick={() => onDelete(() => setMode("view"))}
                      className="rounded-full"
                    >
                      Xóa
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={busy}
                      onClick={() => setMode("view")}
                      className="rounded-full"
                    >
                      Hủy
                    </Button>
                  </>
                ) : (
                  <>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => setMode("edit")}
                        className="font-medium text-primary-dark hover:underline"
                      >
                        Sửa
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => setMode("confirm-delete")}
                        className="font-medium text-destructive hover:underline"
                      >
                        Xóa
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </article>
  );
};

export default ReviewCard;
