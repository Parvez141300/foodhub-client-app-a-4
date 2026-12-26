"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MessageSquare } from "lucide-react";
import { toast } from "sonner";

import {
  createMealReview,
  deleteReview,
  getMealReview,
  updateReview,
} from "@/actions/review.action";
import type { IReview } from "@/types/review.type";

import ReviewHeader from "./ReviewHeader";
import MealReviewsSkeleton from "./MealReviewsSkeleton";
import ReviewForm from "./ReviewForm";
import ReviewRatingSummary from "./ReviewRatingSummary";
import ReviewCard from "./ReviewCard";
import ReviewPagination from "./ReviewPagination";

const PAGE_LIMIT = 10;

export type ReviewSortBy = "newest" | "oldest" | "highest" | "lowest";

interface MealReviewsProps {
  mealId: string;
  averageRating?: number;
  totalReviews?: number;
  currentUserId?: string;
}

export default function MealReviews({
  mealId,
  averageRating = 0,
  totalReviews = 0,
  currentUserId,
}: MealReviewsProps) {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<ReviewSortBy>("newest");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [editingReview, setEditingReview] = useState<IReview | null>(null);

  // ============================================================
  // Query — paginated + sorted from backend
  // ============================================================
  const { data, isLoading, isError } = useQuery({
    queryKey: ["meal-reviews", mealId, page, sortBy],
    queryFn: () =>
      getMealReview(mealId, { page, limit: PAGE_LIMIT, sort_by: sortBy }),
    staleTime: 60 * 1000,
  });

  const reviews = data?.data ?? [];
  const pagination = data?.pagination ?? {
    page: 1,
    limit: PAGE_LIMIT,
    totalItems: 0,
    totalPages: 1,
  };

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["meal-reviews", mealId] });
    queryClient.invalidateQueries({ queryKey: ["meal", mealId] });
  };

  // ============================================================
  // Mutations
  // ============================================================
  const createRootMutation = useMutation({
    mutationFn: ({ rating, comment }: { rating: number; comment: string }) =>
      createMealReview({ mealId, rating, comment }),
    onMutate: () => ({ toastId: toast.loading("Posting review") }),
    onSuccess: (r: any, _v, ctx) => {
      if (!r?.id) return toast.error("Failed to post", { id: ctx?.toastId });
      toast.success("Review posted", { id: ctx?.toastId });
      setPage(1);
      invalidate();
    },
    onError: (e: any, _v, ctx) =>
      toast.error(e?.message || "Failed to post", { id: ctx?.toastId }),
  });

  const replyMutation = useMutation({
    mutationFn: ({
      parentId,
      comment,
    }: {
      parentId: string;
      comment: string;
    }) => createMealReview({ parentId, comment }),
    onMutate: () => ({ toastId: toast.loading("Posting reply") }),
    onSuccess: (r: any, _v, ctx) => {
      if (!r?.id) return toast.error("Failed to reply", { id: ctx?.toastId });
      toast.success("Reply posted", { id: ctx?.toastId });
      setReplyingTo(null);
      invalidate();
    },
    onError: (e: any, _v, ctx) =>
      toast.error(e?.message || "Failed to reply", { id: ctx?.toastId }),
  });

  const editMutation = useMutation({
    mutationFn: ({
      reviewId,
      comment,
      rating,
    }: {
      reviewId: string;
      comment: string;
      rating?: number;
    }) => updateReview(reviewId, { comment, rating }),
    onMutate: () => ({ toastId: toast.loading("Updating review") }),
    onSuccess: (r: any, _v, ctx) => {
      if (!r?.id) return toast.error("Failed to update", { id: ctx?.toastId });
      toast.success("Review updated", { id: ctx?.toastId });
      setEditingReview(null);
      invalidate();
    },
    onError: (e: any, _v, ctx) =>
      toast.error(e?.message || "Failed to update", { id: ctx?.toastId }),
  });

  const deleteMutation = useMutation({
    mutationFn: (reviewId: string) => deleteReview(reviewId),
    onMutate: () => ({ toastId: toast.loading("Deleting review") }),
    onSuccess: (_r, _v, ctx) => {
      toast.success("Review deleted", { id: ctx?.toastId });
      invalidate();
    },
    onError: (e: any, _v, ctx) =>
      toast.error(e?.message || "Failed to delete", { id: ctx?.toastId }),
  });

  const handleDelete = (reviewId: string) => {
    if (!window.confirm("Delete this review?")) return;
    deleteMutation.mutate(reviewId);
  };

  const isMutating =
    replyMutation.isPending ||
    editMutation.isPending ||
    deleteMutation.isPending;

  // ============================================================
  // Loading / Error
  // ============================================================
  if (isLoading) return <MealReviewsSkeleton />;

  if (isError) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        Failed to load reviews.
      </div>
    );
  }

  // ============================================================
  // Render — two-column layout
  // ============================================================
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(280px,1fr)_2fr] lg:gap-10">
      {/* ================= LEFT COLUMN — Review form (sticky) ================= */}
      <aside className="lg:sticky lg:top-8 lg:self-start">
        {currentUserId ? (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold">Write a review</h3>
            <ReviewForm
              onSubmit={(rating, comment) =>
                createRootMutation.mutate({ rating, comment })
              }
              isPending={createRootMutation.isPending}
            />
          </div>
        ) : (
          <div className="rounded-lg border p-6 text-center">
            <h3 className="text-lg font-semibold">Write a review</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Want to share your experience?{" "}
              <Link
                href="/login"
                className="font-medium text-primary hover:underline"
              >
                Log in
              </Link>{" "}
              to write a review.
            </p>
          </div>
        )}
      </aside>

      {/* ================= RIGHT COLUMN — Reviews ================= */}
      <div className="min-w-0 space-y-8">
        {/* Header with sort dropdown */}
        <ReviewHeader
          averageRating={averageRating}
          totalReviews={totalReviews || pagination.totalItems}
          sortBy={sortBy}
          onSortChange={(v) => {
            setSortBy(v);
            setPage(1);
          }}
        />

        {/* Rating summary + histogram (only when reviews exist) */}
        {pagination.totalItems > 0 && (
          <ReviewRatingSummary
            averageRating={averageRating}
            totalReviews={totalReviews || pagination.totalItems}
          />
        )}

        {/* List or empty state */}
        {reviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-4 rounded-full bg-muted p-4">
              <MessageSquare className="size-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium">No reviews yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Be the first to share your experience with this meal.
            </p>
          </div>
        ) : (
          <>
            <div className="divide-y">
              {reviews.map((review) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  currentUserId={currentUserId}
                  isReplying={replyingTo === review.id}
                  onReplyToggle={() =>
                    setReplyingTo(replyingTo === review.id ? null : review.id)
                  }
                  onReplySubmit={(comment) =>
                    replyMutation.mutate({ parentId: review.id, comment })
                  }
                  isEditing={editingReview?.id === review.id}
                  onEditToggle={() =>
                    setEditingReview(
                      editingReview?.id === review.id ? null : review,
                    )
                  }
                  onEditSubmit={(comment, rating) =>
                    editMutation.mutate({
                      reviewId: review.id,
                      comment,
                      rating,
                    })
                  }
                  onDelete={handleDelete}
                  onEditReply={(replyId, comment) =>
                    editMutation.mutate({ reviewId: replyId, comment })
                  }
                  isMutating={isMutating}
                />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <ReviewPagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                totalItems={pagination.totalItems}
                limit={pagination.limit}
                onPageChange={setPage}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
