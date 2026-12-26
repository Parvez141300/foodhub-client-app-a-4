"use server";

import { reviewService } from "@/services/review.service";
import { getCurrentUser } from "./user.action";
import {
    ICreateReviewPayload,
    IReviewQuery,
    IUpdateReviewPayload,
} from "@/types/review.type";

// ============================================================
// Helper — fail fast if not logged in (backend also checks session)
// ============================================================
async function requireUser() {
    const session = await getCurrentUser();
    if (!session?.user) {
        throw new Error("You must be logged in");
    }
    return session.user;
}

// ============================================================
// GET — public, no auth required
// ============================================================
export const getMealReview = async (
    mealId: string,
    query?: IReviewQuery
) => {
    const params = new URLSearchParams();
    if (query?.search) params.set("search", query.search);
    if (query?.sort_by) params.set("sort_by", query.sort_by);
    if (query?.page) params.set("page", String(query.page));
    if (query?.limit) params.set("limit", String(query.limit));

    const qs = params.toString();
    return reviewService.getMealReviews(mealId, qs || undefined);
};

// ============================================================
// POST — create review or reply (any authenticated role)
// ============================================================
export const createMealReview = async (payload: ICreateReviewPayload) => {
    await requireUser(); // fail fast; backend enforces session too
    return reviewService.createReview(payload);
};

// ============================================================
// PATCH — update own review
// ============================================================
export const updateReview = async (
    reviewId: string,
    payload: IUpdateReviewPayload
) => {
    await requireUser();
    return reviewService.updateReview(reviewId, payload);
};

// ============================================================
// DELETE — delete own review
// ============================================================
export const deleteReview = async (reviewId: string) => {
    await requireUser();
    return reviewService.deleteReview(reviewId);
};