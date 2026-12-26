"use client";

import { Star, StarHalf } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ReviewSortBy } from "./MealReviews";

interface ReviewHeaderProps {
  averageRating: number;
  totalReviews: number;
  sortBy: ReviewSortBy;
  onSortChange: (value: ReviewSortBy) => void;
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

export default function ReviewHeader({
  averageRating,
  totalReviews,
  sortBy,
  onSortChange,
}: ReviewHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Customer Reviews
        </h2>
        {totalReviews > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Stars rate={averageRating} />
            <span className="text-sm text-muted-foreground">
              {averageRating.toFixed(1)} out of 5 · {totalReviews}{" "}
              {totalReviews === 1 ? "review" : "reviews"}
            </span>
          </div>
        )}
      </div>

      <Select
        value={sortBy}
        onValueChange={(v) => onSortChange(v as ReviewSortBy)}
      >
        <SelectTrigger className="w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="newest">Newest first</SelectItem>
          <SelectItem value="oldest">Oldest first</SelectItem>
          <SelectItem value="highest">Highest rated</SelectItem>
          <SelectItem value="lowest">Lowest rated</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
