import { env } from "@/env";
import { httpClient } from "@/lib/http/httpClient";
import { ICompare } from "@/types/compare.type";
import { IPaginatedData } from "@/types/pagination.type";

const BACKEND_URL = env.BACKEND_URL;

// ============================================================
// POST /api/compare — add meal to compare
// ============================================================
const createCompare = async ({
    userId,
    sessionId,
    mealId,
}: {
    userId?: string;
    sessionId?: string;
    mealId: string;
}) => {
    const result = await httpClient.post(`${BACKEND_URL}/api/compare`, {
        ...(userId ? { user_id: userId } : {}),
        ...(sessionId ? { session_id: sessionId } : {}),
        meal_id: mealId,
    });

    return result;
};

// ============================================================
// GET /api/compare — list compare items
// ============================================================
const getUserCompare = async (
    queryString?: string,
    sessionId?: string
) => {
    const params = new URLSearchParams(queryString ?? "");
    if (sessionId) params.set("session_id", sessionId);
    const qs = params.toString();

    const result = await httpClient.get<IPaginatedData<ICompare>>(
        `${BACKEND_URL}/api/compare${qs ? `?${qs}` : ""}`
    );

    return result;
};

// ============================================================
// DELETE /api/compare/:compareId — remove meal from compare
// ============================================================
const deleteCompareItem = async ({
    compareId,
    mealId,
    sessionId,
}: {
    compareId: string;
    mealId: string;
    sessionId?: string;
}) => {
    const result = await httpClient.delete(`${BACKEND_URL}/api/compare/${compareId}`, {
        meal_id: mealId,
        ...(sessionId ? { session_id: sessionId } : {}),
    });

    return result;
};

// ============================================================
// POST /api/compare/merge — merge guest compare into user compare
// ============================================================
const mergeGuestCompare = async ({
    userId,
    sessionId,
}: {
    userId: string;
    sessionId: string;
}) => {
    const result = await httpClient.post(`${BACKEND_URL}/api/compare/merge`, {
        user_id: userId,
        session_id: sessionId,
    });

    return result;
};

export const compareService = {
    createCompare,
    getUserCompare,
    deleteCompareItem,
    mergeGuestCompare,
};