import { env } from "@/env";
import { httpClient } from "@/lib/http/httpClient";
import { ICompare } from "@/types/compare.type";
import { IPaginatedData } from "@/types/pagination.type";

const BACKEND_URL = env.BACKEND_URL;

const createCompareWithCompareItem = async ({
    userId,
    mealId,
}: {
    userId: string;
    mealId: string;
}) => {
    const result = await httpClient.post(`${BACKEND_URL}/api/compare`, {
        user_id: userId,
        meal_id: mealId,
    });

    return result;
};

const getUserCompare = async (queryString?: string) => {
    const response = await httpClient.get<IPaginatedData<ICompare>>(
        `${BACKEND_URL}/api/compare?${queryString ?? ""}`
    );

    return response;
};

const deleteUserCompareItem = async (compareId: string, mealId: string) => {
    const response = await httpClient.delete(
        `${BACKEND_URL}/api/compare/${compareId}`,
        {
            meal_id: mealId,
        }
    );

    return response;
};

export const compareService = {
    createCompareWithCompareItem,
    getUserCompare,
    deleteUserCompareItem,
};