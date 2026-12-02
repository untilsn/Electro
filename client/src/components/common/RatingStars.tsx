import { Star } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

interface RatingStarsProps {
  /** 0 – 5, cho phép số lẻ (4.5 => 4 sao rưỡi) */
  rating: number;
  reviewCount?: number;
  className?: string;
}

const STAR_INDEXES = [0, 1, 2, 3, 4];

const RatingStars = ({ rating, reviewCount, className }: RatingStarsProps) => (
  <div className={cn("flex items-center gap-2", className)}>
    <div role="img" aria-label={`${rating.toFixed(1)} trên 5 sao`} className="flex gap-0.5">
      {STAR_INDEXES.map((index) => {
        const fill = Math.min(1, Math.max(0, rating - index));

        return (
          <span key={index} className="relative inline-block size-4">
            <Star
              weight="fill"
              className="absolute inset-0 size-4 text-gray-400"
              aria-hidden="true"
            />
            <span
              className="absolute inset-y-0 left-0 overflow-hidden"
              style={{ width: `${fill * 100}%` }}
            >
              <Star
                weight="fill"
                className="size-4 max-w-none shrink-0 text-primary"
                aria-hidden="true"
              />
            </span>
          </span>
        );
      })}
    </div>

    {reviewCount !== undefined && (
      <span className="text-xs font-light whitespace-nowrap text-gray-500">
        ({reviewCount}
        <span className="hidden sm:inline"> đánh giá</span>)
      </span>
    )}
  </div>
);

export default RatingStars;
