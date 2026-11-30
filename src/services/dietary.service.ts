import { env } from "@/env";
import { httpClient } from "@/lib/http/httpClient";
import { IDietary } from "@/types/dietary.type";
import { IPaginatedData } from "@/types/pagination.type";

const BACKEND_URL = env.NEXT_PUBLIC_BACKEND_URL;

const getAllDietary = async (queryString?: string) => {
    const qs = queryString?.trim();
    const url = `${BACKEND_URL}/api/admin/dietaries${qs ? `?${qs}` : ""}`;
    return await httpClient.get<IPaginatedData<IDietary[]>>(url);
}

const createDietary = async (dietaryName: string) => {
    return await httpClient.post(`${BACKEND_URL}/api/admin/dietaries`, {
        name: dietaryName,
    });
}

const updateDietary = async (dietaryId: string, dietaryName: string) => {
    return await httpClient.patch(`${BACKEND_URL}/api/admin/dietaries/${dietaryId}`, {
        name: dietaryName,
    });
}

const deleteDietary = async (dietaryId: string) => {
    return await httpClient.delete(`${BACKEND_URL}/api/admin/dietaries/${dietaryId}`);
}

export const dietaryService = {
    getAllDietary,
    createDietary,
    updateDietary,
    deleteDietary,
}