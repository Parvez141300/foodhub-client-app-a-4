"use server";

import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import { compareService } from "@/services/compare.service";

const COMPARE_SESSION_COOKIE = "compare_session";
const COMPARE_SESSION_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days

// ============================================================
// Cookie helpers
// ============================================================

/** Read the compare session cookie, or create one if missing */
async function getOrCreateCompareSessionId(): Promise<string> {
    const cookieStore = await cookies();
    let sessionId = cookieStore.get(COMPARE_SESSION_COOKIE)?.value;

    if (!sessionId) {
        sessionId = randomUUID();
        cookieStore.set(COMPARE_SESSION_COOKIE, sessionId, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: COMPARE_SESSION_TTL_SECONDS,
            path: "/",
        });
    }

    return sessionId;
}

/** Read-only — does not create the cookie */
async function getCompareSessionId(): Promise<string | undefined> {
    const cookieStore = await cookies();
    return cookieStore.get(COMPARE_SESSION_COOKIE)?.value;
}

// ============================================================
// POST — create compare item
// ============================================================

export const createCompareWithCompareItem = async ({
    mealId,
}: {
    mealId: string;
}) => {
    const sessionId = await getOrCreateCompareSessionId();
    return compareService.createCompare({ sessionId, mealId });
};

// ============================================================
// GET — list compare items
// ============================================================

export const getUserCompare = async (queryString?: string) => {
    const sessionId = await getCompareSessionId();

    // No session yet → empty result, no backend roundtrip
    if (!sessionId) {
        return {
            data: null,
            pagination: { page: 1, limit: 10, total: 0, totalPage: 0 },
        };
    }

    return compareService.getUserCompare(queryString, sessionId);
};

// ============================================================
// DELETE — remove compare item
// ============================================================

export const deleteUserCompareItem = async ({
    compareId,
    mealId,
}: {
    compareId: string;
    mealId: string;
}) => {
    const sessionId = await getCompareSessionId();
    if (!sessionId) {
        throw new Error("No compare session found");
    }

    return compareService.deleteCompareItem({
        compareId,
        mealId,
        sessionId,
    });
};