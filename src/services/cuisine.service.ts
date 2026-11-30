import { env } from "@/env";
import { httpClient } from "@/lib/http/httpClient";
import { ICuisine } from "@/types/cuisine.type";
import { IPaginatedData } from "@/types/pagination.type";

const BACKEND_URL = env.NEXT_PUBLIC_BACKEND_URL;

const getAllCuisine = async (queryString?: string) => {
    const qs = queryString?.trim();
    const url = `${BACKEND_URL}/api/admin/cuisines${qs ? `?${qs}` : ""}`;
    return await httpClient.get<IPaginatedData<ICuisine[]>>(url);
}

const createCuisine = async (cuisineName: string) => {
    return await httpClient.post(`${BACKEND_URL}/api/admin/cuisines`, {
        name: cuisineName,
    });
}

const updateCuisine = async (cuisineId: string, cuisineName: string) => {
    return await httpClient.patch(`${BACKEND_URL}/api/admin/cuisines/${cuisineId}`, {
        name: cuisineName,
    });
}

const deleteCuisine = async (cuisineId: string) => {
    return await httpClient.delete(`${BACKEND_URL}/api/admin/cuisines/${cuisineId}`);
}

export const cuisineService = {
    getAllCuisine,
    createCuisine,
    updateCuisine,
    deleteCuisine,
}