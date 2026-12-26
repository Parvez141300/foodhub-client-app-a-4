// src/types/review.type.ts

export interface IReviewUser {
  id: string;
  name: string;
  image: string | null;
  role: "CUSTOMER" | "PROVIDER" | "RIDER" | "ADMIN";
}

export interface IReview {
  id: string;
  author_id: string;
  meal_id: string;
  rating: number | null;
  comment: string;
  parent_id: string | null;
  created_at: string;
  updated_at: string;
  user: IReviewUser;
  replies?: IReview[]; // present on top-level reviews
}

export interface IReviewsPagination {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export interface IReviewsResponse {
  data: IReview[];
  pagination: IReviewsPagination;
}

export interface ICreateReviewPayload {
  /** Required for root reviews; ignored for replies (derived from parent) */
  mealId?: string;
  /** Provide to create a reply; omit for root review */
  parentId?: string | null;
  /** Required for root reviews (1–5); must be omitted/null for replies */
  rating?: number | null;
  comment: string;
}

export interface IUpdateReviewPayload {
  comment?: string;
  /** Only applies to root reviews; ignored for replies */
  rating?: number;
}

export interface IReviewQuery {
  search?: string;
  sort_by?: "newest" | "oldest" | "highest" | "lowest";
  page?: number;
  limit?: number;
}