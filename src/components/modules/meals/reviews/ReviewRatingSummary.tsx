"use client";

import { Star, StarHalf } from "lucide-react";

interface ReviewRatingSummaryProps {
  averageRating: number;
  totalReviews: number;
}

function Stars({ rate }: { rate: number }) {
  const rounded = Math.round(rate * 2) / 2;
  return (
    <div
      className="flex gap-0.5"
      role="img"
      aria-label={`${rate.toFixed(1)} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className="relative size-5">
          <Star className="absolute size-5 fill-muted stroke-muted-foreground/30" />
          {rounded >= n && (
            <Star className="absolute size-5 fill-yellow-500 stroke-yellow-500" />
          )}
          {rounded === n - 0.5 && (
            <StarHalf className="absolute size-5 fill-yellow-500 stroke-yellow-500" />
          )}
        </span>
      ))}
    </div>
  );
}

export default function ReviewRatingSummary({
  averageRating,
  totalReviews,
}: ReviewRatingSummaryProps) {
  if (totalReviews === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-8 rounded-lg border bg-muted/30 p-5">
      {/* Left: big average number + stars */}
      <div className="flex flex-col items-center">
        <p className="text-4xl font-bold">{averageRating.toFixed(1)}</p>
        <Stars rate={averageRating} />
        <p className="mt-1 text-xs text-muted-foreground">
          {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
        </p>
      </div>

      {/* Right: histogram bars (placeholder percentages) */}
      <div className="min-w-48 flex-1 space-y-1.5">
        {[5, 4, 3, 2, 1].map((n) => {
          const pct = n <= Math.round(averageRating) ? 100 : 20;
          return (
            <div key={n} className="flex items-center gap-2 text-xs">
              <span className="w-10">{n} star</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-yellow-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
