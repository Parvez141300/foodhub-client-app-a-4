"use server";

import { mealService } from "@/services/meal.service"
import { ICreateMealPayload, IMeal, IUpdateMealPayload } from "@/types/meal.type";
import { updateTag } from "next/cache";


export const getAllOrQueryMeal = async (params?: Record<string, any>) => {
    try {
        console.log("Server action called with params:", params);
        const result = await mealService.getAllOrQueryMeal(params);
        return result;
    } catch (error) {
        console.error("Error in getAllOrQueryMeal:", error);
        return { data: null, error: "Failed to fetch meals" };
    }
}

export const getAllOrQueryUserMeal = async (queryString: string) => {
    const result = await mealService.getAllOrQueryUserMeal(queryString);

    return result;
}

export const createMeal = async (payload: ICreateMealPayload): Promise<IMeal> => {
    const result = await mealService.createMeal(payload);
    return result;
}

export const deleteUserMeal = async (mealId: string) => {
    const result = await mealService.deleteUserMeal(mealId);
    updateTag('provider-meals');
    return result;
}

export const updateMealById = async (
    mealId: string,
    payload: IUpdateMealPayload,
): Promise<IMeal> => {
    const result = await mealService.updateMealById(mealId, payload);
    console.log("updateMealById result:", result);
    updateTag('provider-meals');
    return result;
}

export const getMealById = async (mealId: string) => {
    const result = await mealService.getMealById(mealId);
    return result;
}
