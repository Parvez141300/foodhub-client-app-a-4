import { env } from "@/env";
import { httpClient } from "@/lib/http/httpClient";
import {
    ICreateReviewPayload,
    IReview,
    IReviewsResponse,
    IUpdateReviewPayload,
} from "@/types/review.type";

const BACKEND_URL = env.BACKEND_URL;

// ============================================================
// GET — paginated reviews for a meal
// ============================================================
const getMealReviews = async (
    mealId: string,
    queryString?: string
): Promise<IReviewsResponse> => {
    const qs = queryString ? `?${queryString}` : "";
    const response = await httpClient.get<IReviewsResponse>(
        `${BACKEND_URL}/api/reviews/${mealId}${qs}`
    );
    if (!response) {
        throw new Error("Failed to fetch meal reviews");
    }
    return response;
};

// ============================================================
// POST — create root review OR reply
// ============================================================
const createReview = async (
    payload: ICreateReviewPayload
): Promise<IReview> => {
    return httpClient.post<IReview>(`${BACKEND_URL}/api/reviews`, {
        ...(payload.mealId ? { meal_id: payload.mealId } : {}),
        ...(payload.parentId !== undefined ? { parent_id: payload.parentId } : {}),
        ...(payload.rating !== undefined ? { rating: payload.rating } : {}),
        comment: payload.comment,
    });
};

// ============================================================
// PATCH — edit own review
// ============================================================
const updateReview = async (
    reviewId: string,
    payload: IUpdateReviewPayload
): Promise<IReview> => {
    return httpClient.patch<IReview>(
        `${BACKEND_URL}/api/reviews/${reviewId}`,
        payload
    );
};

// ============================================================
// DELETE — delete own review (cascades replies if root)
// ============================================================
const deleteReview = async (
    reviewId: string
): Promise<{ deleted: boolean; id: string }> => {
    return httpClient.delete<{ deleted: boolean; id: string }>(
        `${BACKEND_URL}/api/reviews/${reviewId}`
    );
};

export const reviewService = {
    getMealReviews,
    createReview,
    updateReview,
    deleteReview,
};