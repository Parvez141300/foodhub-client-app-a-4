"use server";

import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import { compareService } from "@/services/compare.service";
import { getCurrentUser } from "./user.action";

const GUEST_SESSION_COOKIE = "guest_session";
const GUEST_SESSION_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days

// ============================================================
// Internal helpers
// ============================================================

/** Soft auth check — returns null on any error (guest mode) */
async function tryGetUser() {
    try {
        const session = await getCurrentUser();
        return session?.user ?? null;
    } catch {
        return null;
    }
}

/** Read the guest cookie, or create one if missing */
async function getOrCreateGuestSessionId(): Promise<string> {
    const cookieStore = await cookies();
    let sessionId = cookieStore.get(GUEST_SESSION_COOKIE)?.value;

    if (!sessionId) {
        sessionId = randomUUID();
        cookieStore.set(GUEST_SESSION_COOKIE, sessionId, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: GUEST_SESSION_TTL_SECONDS,
            path: "/",
        });
    }

    return sessionId;
}

/** Read-only guest cookie (does not create) */
async function getGuestSessionId(): Promise<string | undefined> {
    const cookieStore = await cookies();
    return cookieStore.get(GUEST_SESSION_COOKIE)?.value;
}

// ============================================================
// POST — create compare item (user OR guest)
// ============================================================

export const createCompareWithCompareItem = async ({
    mealId,
}: {
    mealId: string;
}) => {
    const user = await tryGetUser();

    // Logged in → send user_id
    if (user) {
        return await compareService.createCompare({
            userId: user.id,
            mealId,
        });
    }

    // Guest → get or create cookie, send session_id
    const sessionId = await getOrCreateGuestSessionId();
    return await compareService.createCompare({ sessionId, mealId });
};

// ============================================================
// GET — list compare items (user OR guest)
// ============================================================

export const getUserCompare = async (queryString?: string) => {
    const user = await tryGetUser();

    // Logged in → backend reads user_id from auth (or from query — either works)
    if (user) {
        return await compareService.getUserCompare(queryString);
    }

    // Guest → only hit backend if a session cookie exists
    const sessionId = await getGuestSessionId();
    if (!sessionId) {
        // No guest session yet → empty result, skip roundtrip
        return {
            data: null,
            pagination: { page: 1, limit: 10, total: 0, totalPage: 0 },
        };
    }

    return await compareService.getUserCompare(queryString, sessionId);
};

// ============================================================
// DELETE — remove compare item (user OR guest)
// ============================================================

export const deleteUserCompareItem = async ({
    compareId,
    mealId,
}: {
    compareId: string;
    mealId: string;
}) => {
    const user = await tryGetUser();

    if (user) {
        return compareService.deleteCompareItem({ compareId, mealId });
    }

    const sessionId = await getGuestSessionId();
    if (!sessionId) {
        throw new Error("No guest session found");
    }

    return compareService.deleteCompareItem({
        compareId,
        mealId,
        sessionId,
    });
};

// ============================================================
// MERGE — call after successful login / register
// ============================================================

/**
 * Merges the guest's compare list into the user's compare list.
 * - Reads the guest cookie (if any)
 * - Asks the backend to merge
 * - Deletes the cookie afterwards
 *
 * Safe to call even if there's no guest session (no-op).
 * Never throws — merge failure must not block login.
 */
export const mergeGuestCompareOnLogin = async (userId: string) => {
    const sessionId = await getGuestSessionId();
    if (!sessionId) return { merged: 0 };

    try {
        const result = await compareService.mergeGuestCompare({
            userId,
            sessionId,
        });

        // Clean up the guest cookie — no longer needed
        const cookieStore = await cookies();
        cookieStore.delete(GUEST_SESSION_COOKIE);

        return result;
    } catch (error) {
        console.error("Failed to merge guest compare:", error);
        return { merged: 0 };
    }
};