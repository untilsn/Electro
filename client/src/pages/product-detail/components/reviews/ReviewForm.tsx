import { useId, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import type { ReviewInput } from "@/types/shop";

import StarInput from "./StarInput";

export const MAX_COMMENT_LENGTH = 1000;

interface ReviewFormProps {
  initial?: ReviewInput;
  submitLabel: string;
  pending: boolean;
  onSubmit: (input: ReviewInput) => void;
  onCancel?: () => void;
}

/** Form viết / sửa đánh giá: số sao (bắt buộc) + nhận xét (tùy chọn, tối đa 1000 ký tự). */
const ReviewForm = ({ initial, submitLabel, pending, onSubmit, onCancel }: ReviewFormProps) => {
  const id = useId();
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [comment, setComment] = useState(initial?.comment ?? "");
  const [showError, setShowError] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (rating < 1) {
      setShowError(true);
      return;
    }
    onSubmit({ rating, comment: comment.trim() });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
      <div>
        <StarInput
          name={`rating-${id}`}
          value={rating}
          onChange={(value) => {
            setRating(value);
            setShowError(false);
          }}
        />
        {showError && (
          <p role="alert" className="mt-1 text-sm text-destructive">
            Vui lòng chọn số sao.
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`comment-${id}`} className="sr-only">
          Nhận xét
        </label>
        <textarea
          id={`comment-${id}`}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          maxLength={MAX_COMMENT_LENGTH}
          rows={4}
          placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm (không bắt buộc)"
          className="w-full resize-y border border-input bg-white px-3 py-2 text-sm text-gray-800 outline-none placeholder:text-gray-500 focus:border-primary"
        />
        <p className="mt-1 text-right text-xs font-light text-gray-500">
          {comment.length}/{MAX_COMMENT_LENGTH}
        </p>
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={pending} className="rounded-full px-6">
          {pending ? "Đang gửi..." : submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={pending} className="rounded-full px-6">
            Hủy
          </Button>
        )}
      </div>
    </form>
  );
};

export default ReviewForm;
