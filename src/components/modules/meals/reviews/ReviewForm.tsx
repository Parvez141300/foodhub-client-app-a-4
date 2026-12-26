"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Rating } from "@/components/reui/rating";

interface ReviewFormProps {
  onSubmit: (rating: number, comment: string) => void;
  isPending: boolean;
  initialRating?: number;
  initialComment?: string;
  submitLabel?: string;
  onCancel?: () => void;
  /** true = reply mode → hides rating field, smaller textarea */
  hideRating?: boolean;
}

export default function ReviewForm({
  onSubmit,
  isPending,
  initialRating = 0,
  initialComment = "",
  submitLabel = "Post review",
  onCancel,
  hideRating = false,
}: ReviewFormProps) {
  const [rating, setRating] = useState(initialRating);
  const [comment, setComment] = useState(initialComment);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(rating, comment.trim());
  };

  const canSubmit =
    !isPending && comment.trim().length > 0 && (hideRating || rating > 0);

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border p-4">
      {!hideRating && (
        <div className="space-y-2">
          <label className="text-sm font-medium">Your rating</label>
          <Rating
            rating={rating}
            editable
            showValue
            onRatingChange={setRating}
          />
        </div>
      )}

      <div className="space-y-2">
        <label className="text-sm font-medium">
          {hideRating ? "Your reply" : "Your review"}
        </label>
        <Textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={
            hideRating ? "Write a reply..." : "Share your experience..."
          }
          rows={hideRating ? 2 : 3}
        />
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" size="sm" disabled={!canSubmit}>
          {isPending ? "Posting..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
