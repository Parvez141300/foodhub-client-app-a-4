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
  isReplying: boolean;
  onReplyToggle: () => void;
  onReplySubmit: (comment: string) => void;
  isEditing: boolean;
  onEditToggle: () => void;
  /** (comment, rating) — matches what MealReviews passes */
  onEditSubmit: (comment: string, rating: number) => void;
  onDelete: (reviewId: string) => void;
  onEditReply: (reviewId: string, comment: string) => void;
  isMutating: boolean;
}

// ============================================================
// Root review card
// ============================================================
export default function ReviewCard({
  review,
  currentUserId,
  isReplying,
  onReplyToggle,
  onReplySubmit,
  isEditing,
  onEditToggle,
  onEditSubmit,
  onDelete,
  onEditReply,
  isMutating,
}: ReviewCardProps) {
  const isOwner = currentUserId === review.author_id;

  return (
    <article className="py-6 first:pt-0">
      {/* ----- Edit form ----- */}
      {isEditing ? (
        <ReviewForm
          initialRating={Number(review.rating ?? 0)}
          initialComment={review.comment}
          onSubmit={(rating, comment) => onEditSubmit(comment, rating)}
          onCancel={onEditToggle}
          isPending={isMutating}
          submitLabel="Save changes"
        />
      ) : (
        <>
          {review.rating !== null && (
            <Rating rating={review.rating} className="[&_svg]:size-4" />
          )}

          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {review.comment}
          </p>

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

          <div className="mt-3 flex gap-4 text-xs">
            {currentUserId && (
              <button
                type="button"
                onClick={onReplyToggle}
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
                  onClick={onEditToggle}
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

      {/* ----- Reply form ----- */}
      {isReplying && (
        <div className="mt-4 ml-11">
          <ReviewForm
            hideRating
            onSubmit={(_, comment) => onReplySubmit(comment)}
            onCancel={onReplyToggle}
            isPending={isMutating}
            submitLabel="Post reply"
          />
        </div>
      )}

      {/* ----- Nested replies ----- */}
      {review.replies && review.replies.length > 0 && (
        <div className="mt-4 ml-11 space-y-4 border-l-2 border-muted pl-4">
          {review.replies.map((reply) => (
            <ReplyItem
              key={reply.id}
              reply={reply}
              currentUserId={currentUserId}
              onDelete={onDelete}
              onEditReply={onEditReply}
              isMutating={isMutating}
            />
          ))}
        </div>
      )}
    </article>
  );
}

// ============================================================
// Nested reply item
// ============================================================
interface ReplyItemProps {
  reply: IReview;
  currentUserId?: string;
  onDelete: (reviewId: string) => void;
  onEditReply: (reviewId: string, comment: string) => void;
  isMutating: boolean;
}

function ReplyItem({
  reply,
  currentUserId,
  onDelete,
  onEditReply,
  isMutating,
}: ReplyItemProps) {
  const [editing, setEditing] = React.useState(false);
  const isOwner = currentUserId === reply.author_id;

  if (editing) {
    return (
      <ReviewForm
        hideRating
        initialComment={reply.comment}
        onSubmit={(_, comment) => {
          onEditReply(reply.id, comment);
          setEditing(false);
        }}
        onCancel={() => setEditing(false)}
        isPending={isMutating}
        submitLabel="Save"
      />
    );
  }

  return (
    <div className="flex gap-2">
      <Avatar className="size-7 shrink-0">
        <AvatarImage src={reply.user?.image || undefined} />
        <AvatarFallback className="text-xs">
          {initials(reply.user?.name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium">{reply.user?.name}</span>
          {isProviderRole(reply.user?.role) && (
            <Badge variant="secondary" className="text-xs">
              <BadgeCheck className="mr-1 size-3" />
              {reply.user?.role === "ADMIN" ? "Admin" : "Provider"}
            </Badge>
          )}
          <span className="text-muted-foreground">·</span>
          <span className="text-xs text-muted-foreground">
            {formatDate(reply.created_at)}
          </span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">{reply.comment}</p>
        {isOwner && (
          <div className="mt-1 flex gap-3 text-xs">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="flex items-center gap-1 text-muted-foreground hover:text-foreground"
            >
              <Pencil className="size-3" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(reply.id)}
              className="flex items-center gap-1 text-destructive hover:underline"
            >
              <Trash2 className="size-3" />
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
