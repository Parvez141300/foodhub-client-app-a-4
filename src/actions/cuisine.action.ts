'use server';

import { cuisineService } from "@/services/cuisine.service";
import { revalidateTag } from "next/cache";

export const getAllCuisine = async (queryString?: string) => {
    return await cuisineService.getAllCuisine(queryString);
}

export const createCuisine = async (cuisineName: string) => {
    const res = await cuisineService.createCuisine(cuisineName);
    return res;
}

export const updateCuisine = async (cuisineId: string, cuisineName: string) => {
    const res = await cuisineService.updateCuisine(cuisineId, cuisineName);
    return res;
}

export const deleteCuisine = async (cuisineId: string) => {
    const res = await cuisineService.deleteCuisine(cuisineId);
    return res;
}