
import { env } from "@/env";
import { httpClient } from "@/lib/http/httpClient";
import { ICategory } from "@/types/category.type";
import { IPaginatedData } from "@/types/pagination.type";
import { cookies } from "next/headers";

const BACKEND_URL = env.NEXT_PUBLIC_BACKEND_URL;

const getAllCategory = async (queryString?: string) => {
    const result = await httpClient.get<IPaginatedData<ICategory[]>>(`${BACKEND_URL}/api/admin/categories?${queryString}`);

    return result;
}

const createCategory = async (categoryName: string, creatorId: string) => {
    const cookieStore = await cookies();
    const result = await fetch(`${BACKEND_URL}/api/admin/categories`, {
        method: "POST",
        headers: {
            'Content-Type': 'application/json',
            Cookie: cookieStore.toString()
        },
        body: JSON.stringify({ name: categoryName, creator_id: creatorId })
    });

    const res = result.json();
    return res;
}

const updateCategory = async (categoryId: string, categoryName: string) => {
    const result = await httpClient.patch(`${BACKEND_URL}/api/admin/categories/${categoryId}`, {
        name: categoryName,
    });

    return result;
}

const deleteCategory = async (categoryId: string) => {

    const result = await httpClient.delete(`${BACKEND_URL}/api/admin/categories/${categoryId}`);

    return result;
}

export const categoryService = {
    getAllCategory,
    createCategory,
    updateCategory,
    deleteCategory,
}