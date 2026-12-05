import { env } from "@/env";
import { cookies } from "next/headers";
import { userServices } from "./user.service";
import { httpClient } from "@/lib/http/httpClient";
import { IPaginatedData } from "@/types/pagination.type";
import { IMeal } from "@/types/meal.type";

interface GetMealsParams {
    is_featured?: boolean;
    search?: string;
    page?: string;
    limit?: string;
}

interface MealSercieOptions {
    cache: string;
    revalidate: number;
}

const BACKEND_URL = env.BACKEND_URL;

const getAllOrQueryMeal = async (params?: GetMealsParams, options?: MealSercieOptions) => {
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

const getAllOrQueryUserMeal = async (queryString: string) => {
    const result = await httpClient.get<IPaginatedData<IMeal[]>>(`${BACKEND_URL}/api/user/meals?${queryString}`);

    return result;
}

const getHomeMeals = async (params?: GetMealsParams, options?: MealSercieOptions) => {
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

const createMeal = async (payload: Record<string, string>) => {
    const cookieStore = await cookies();
    const result = await fetch(`${BACKEND_URL}/api/provider/meals`, {
        method: "POST",
        headers: {
            'Content-type': 'application/json',
            cookie: cookieStore.toString(),
        },
        body: JSON.stringify(payload),
    });

    const res = await result.json();
    return res;
}

const deleteUserMeal = async (mealId: string) => {
    const cookieStore = await cookies();
    const result = await fetch(`${BACKEND_URL}/api/provider/meals/${mealId}`, {
        method: "DELETE",
        headers: {
            'Content-type': 'application/json',
            cookie: cookieStore.toString(),
        },
    });

    const res = await result.json();
    return res;
}

const getMealById = async (mealId: string) => {
    const cookieStore = await cookies();
    const result = await fetch(`${BACKEND_URL}/api/meals/${mealId}`, {
        method: "GET",
        headers: {
            'Content-type': 'application/json',
            cookie: cookieStore.toString(),
        },
    });

    const res = await result.json();
    return res;
}

const updateMealById = async (mealId: string, payload: Record<string, any>) => {
    const cookieStore = await cookies();
    const result = await fetch(`${BACKEND_URL}/api/provider/meals/${mealId}`, {
        method: "PATCH",
        headers: {
            'Content-type': 'application/json',
            cookie: cookieStore.toString(),
        },
        body: JSON.stringify(payload),
    });

    const res = await result.json();
    return res;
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