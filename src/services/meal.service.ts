import { env } from "@/env";
import { cookies } from "next/headers";
import { userServices } from "./user.service";
import { httpClient } from "@/lib/http/httpClient";
import { IPaginatedData } from "@/types/pagination.type";
import { ICreateMealPayload, IMeal, IUpdateMealPayload } from "@/types/meal.type";
import { updateTag } from "next/cache";

interface GetMealsParams {
    is_featured?: boolean;
    search?: string;
    page?: string;
    limit?: string;
}

interface MealServiceOptions {
    cache: string;
    revalidate: number;
}

const BACKEND_URL = env.BACKEND_URL;

const getAllOrQueryMeal = async (params?: GetMealsParams, options?: MealServiceOptions) => {
    try {
        const url = new URL(`${BACKEND_URL}/api/meals?`);

        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                if (value !== null && value !== undefined && value !== '') {
                    url.searchParams.append(key, value);
                }
            })
        }

        const res = await fetch(url.toString(), {
            next: {
                tags: ["meals"],
            }
        });
        const meals = await res.json();

        return meals as IPaginatedData<IMeal[]>;

    } catch (error) {
        console.log(error);
        return { data: null };
    }
}

const getAllOrQueryUserMeal = async (queryString: string) => {
    const result = await httpClient.get<IPaginatedData<IMeal[]>>(`${BACKEND_URL}/api/user/meals?${queryString}`);

    return result;
}

const getHomeMeals = async (params?: GetMealsParams, options?: MealServiceOptions) => {
    try {
        const url = new URL(`${BACKEND_URL}/api/meals?`);

        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                if (value !== null && value !== undefined && value !== '') {
                    url.searchParams.append(key, value);
                }
            })
        }

        const res = await fetch(url.toString(), {
            next: {
                tags: ["meals"],
            }
        });
        const meals = await res.json();

        return meals;

    } catch (error) {
        console.log(error);
        return { data: null };
    }
}

const createMeal = async (payload: ICreateMealPayload): Promise<IMeal> => {
    const result = await httpClient.post(`${BACKEND_URL}/api/user/meals`, payload);
    updateTag("meals");
    return result;
}

const deleteUserMeal = async (mealId: string) => {
    const result = await httpClient.delete(`${BACKEND_URL}/api/user/meals/${mealId}`);
    updateTag("meals");
    return result;
}

const getMealById = async (mealId: string) => {
    const result = await httpClient.get<IMeal>(`${BACKEND_URL}/api/meals/${mealId}`);

    return result;
}

const updateMealById = async (
    mealId: string,
    payload: IUpdateMealPayload,
): Promise<IMeal> => {
    const result = await httpClient.patch(`${BACKEND_URL}/api/user/meals/${mealId}`, payload);
    updateTag("meals");
    return result;
}

const getAllFeaturedMeals = async () => {
    const cookieStore = await cookies();
    const result = await fetch(`${BACKEND_URL}/api/meals/featured`, {
        next: {
            tags: ["featured-meals"]
        }
    });

    const res = await result.json();
    return res;
}

export const mealService = {
    getAllOrQueryMeal,
    getHomeMeals,
    createMeal,
    getAllOrQueryUserMeal,
    deleteUserMeal,
    getMealById,
    updateMealById,
    getAllFeaturedMeals,
}