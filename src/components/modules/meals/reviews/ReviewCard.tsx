"use client";

import * as React from "react";
import { BadgeCheck, Pencil, Reply as ReplyIcon, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Rating } from "@/components/reui/rating";
import ReviewForm from "./ReviewForm";
import type { IReview } from "@/types/review.type";

// ============================================================
// Helpers
// ============================================================
const initials = (name?: string) =>
  name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() ?? "?";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

const isProviderRole = (role?: string) =>
  role === "PROVIDER" || role === "ADMIN";

// ============================================================
// Props
// ============================================================
interface ReviewCardProps {
  review: IReview;
  currentUserId?: string;
  replyingTo: string | null;
  editingReviewId: string | null;
  onReplyToggle: (reviewId: string) => void;
  onReplySubmit: (reviewId: string, comment: string) => void;
  onEditToggle: (reviewId: string) => void;
  onEditSubmit: (reviewId: string, comment: string, rating?: number) => void;
  onDelete: (reviewId: string) => void;
  isMutating: boolean;
  /** Root = 0, replies = 1+, used for indentation */
  depth?: number;
}

// ============================================================
// Component — recursive
// ============================================================
export default function ReviewCard({
  review,
  currentUserId,
  replyingTo,
  editingReviewId,
  onReplyToggle,
  onReplySubmit,
  onEditToggle,
  onEditSubmit,
  onDelete,
  isMutating,
  depth = 0,
}: ReviewCardProps) {
  const isOwner = currentUserId === review.author_id;
  const isReplying = replyingTo === review.id;
  const isEditing = editingReviewId === review.id;

  // Root reviews use the shadcnblock-style layout; replies are compact
  const isReply = depth > 0 || !!review.parent_id;

  return (
    <article className={isReply ? "py-3" : "py-6 first:pt-0"}>
      {/* ----- Edit form ----- */}
      {isEditing ? (
        <ReviewForm
          hideRating={!!review.parent_id}
          initialRating={Number(review.rating ?? 0)}
          initialComment={review.comment}
          onSubmit={(rating, comment) =>
            onEditSubmit(
              review.id,
              comment,
              review.parent_id ? undefined : rating,
            )
          }
          onCancel={() => onEditToggle(review.id)}
          isPending={isMutating}
          submitLabel="Save changes"
        />
      ) : (
        <>
          {/* Rating (root reviews only) */}
          {review.rating !== null && depth === 0 && (
            <Rating rating={review.rating} className="[&_svg]:size-4" />
          )}

          {/* Comment */}
          <p
            className={
              depth === 0
                ? "mt-2 text-sm leading-relaxed text-muted-foreground"
                : "text-sm text-muted-foreground"
            }
          >
            {review.comment}
          </p>

          {/* Author row */}
          {depth === 0 ? (
            <div className="mt-3 flex items-center gap-3">
              <Avatar className="size-8">
                <AvatarImage src={review.user?.image || undefined} />
                <AvatarFallback className="text-xs">
                  {initials(review.user?.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-medium">{review.user?.name}</span>
                {isProviderRole(review.user?.role) && (
                  <span className="flex items-center gap-1 text-emerald-600">
                    <BadgeCheck className="size-4" />
                    <span className="text-xs">
                      {review.user?.role === "ADMIN" ? "Admin" : "Provider"}
                    </span>
                  </span>
                )}
                <span className="text-muted-foreground">·</span>
                <span className="text-muted-foreground">
                  {formatDate(review.created_at)}
                </span>
              </div>
            </div>
          ) : (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
              <Avatar className="size-6">
                <AvatarImage src={review.user?.image || undefined} />
                <AvatarFallback className="text-[10px]">
                  {initials(review.user?.name)}
                </AvatarFallback>
              </Avatar>
              <span className="font-medium">{review.user?.name}</span>
              {isProviderRole(review.user?.role) && (
                <Badge variant="secondary" className="text-xs">
                  <BadgeCheck className="mr-1 size-3" />
                  {review.user?.role === "ADMIN" ? "Admin" : "Provider"}
                </Badge>
              )}
              <span className="text-muted-foreground">·</span>
              <span className="text-xs text-muted-foreground">
                {formatDate(review.created_at)}
              </span>
            </div>
          )}

          {/* Actions — Reply at every level, Edit/Delete if owner */}
          <div className="mt-2 flex gap-4 text-xs">
            {currentUserId && (
              <button
                type="button"
                onClick={() => onReplyToggle(review.id)}
                className="flex items-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
              >
                <ReplyIcon className="size-3" />
                Reply
              </button>
            )}
            {isOwner && (
              <>
                <button
                  type="button"
                  onClick={() => onEditToggle(review.id)}
                  className="flex items-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Pencil className="size-3" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(review.id)}
                  className="flex items-center gap-1 text-destructive transition-colors hover:underline"
                >
                  <Trash2 className="size-3" />
                  Delete
                </button>
              </>
            )}
          </div>
        </>
      )}

      {/* ----- Reply form (for THIS review — any depth) ----- */}
      {isReplying && (
        <div className={depth === 0 ? "mt-4 ml-11" : "mt-3 ml-8"}>
          <ReviewForm
            hideRating
            onSubmit={(_, comment) => onReplySubmit(review.id, comment)}
            onCancel={() => onReplyToggle(review.id)}
            isPending={isMutating}
            submitLabel="Post reply"
          />
        </div>
      )}

      {/* ----- Nested replies (recursive) ----- */}
      {review.replies && review.replies.length > 0 && (
        <div
          className={
            depth === 0
              ? "mt-4 ml-11 space-y-3 border-l-2 border-muted pl-4"
              : "mt-3 ml-8 space-y-2 border-l-2 border-muted pl-3"
          }
        >
          {review.replies.map((reply) => (
            <ReviewCard
              key={reply.id}
              review={reply}
              currentUserId={currentUserId}
              replyingTo={replyingTo}
              editingReviewId={editingReviewId}
              onReplyToggle={onReplyToggle}
              onReplySubmit={onReplySubmit}
              onEditToggle={onEditToggle}
              onEditSubmit={onEditSubmit}
              onDelete={onDelete}
              isMutating={isMutating}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </article>
  );
}
