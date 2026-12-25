"use server";

import { compareService } from "@/services/compare.service";

export const createCompareWithCompareItem = async ({
    userId,
    mealId,
}: {
    userId: string;
    mealId: string;
}) => {
    const result = await compareService.createCompareWithCompareItem({
        userId,
        mealId,
    });

    return result;
};

export const deleteUserCompareItem = async (
    compareId: string,
    mealId: string
) => {
    const result = await compareService.deleteUserCompareItem(compareId, mealId);
    return result;
};

export const getUserCompare = async (queryString?: string) => {
    const result = await compareService.getUserCompare(queryString);
    return result;
};