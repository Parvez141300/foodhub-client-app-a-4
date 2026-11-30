"use server";

import { categoryService } from "@/services/category.service";
import { userServices } from "@/services/user.service";

export const getAllCategory = async (queryString?: string) => {
    const result = await categoryService.getAllCategory(queryString);

    return result;
}

export const createCategory = async (categoryName: string) => {
    const userData = await userServices.getSession();
    const creatorId = userData?.user?.id;
    const res = await categoryService.createCategory(categoryName, creatorId);
    return res;
}

export const deleteCategory = async (categoryId: string) => {
    const res = await categoryService.deleteCategory(categoryId);

    return res;
}

export const updateCategory = async (categoryId: string, categoryName: string) => {
    const res = await categoryService.updateCategory(categoryId, categoryName);

    return res;
}