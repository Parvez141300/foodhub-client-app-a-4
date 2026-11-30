'use server';

import { dietaryService } from "@/services/dietary.service";

export const getAllDietary = async (queryString?: string) => {
    return await dietaryService.getAllDietary(queryString);
}

export const createDietary = async (dietaryName: string) => {
    return await dietaryService.createDietary(dietaryName);
}

export const updateDietary = async (dietaryId: string, dietaryName: string) => {
    return await dietaryService.updateDietary(dietaryId, dietaryName);
}

export const deleteDietary = async (dietaryId: string) => {
    return await dietaryService.deleteDietary(dietaryId);
}