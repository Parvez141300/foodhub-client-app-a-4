import { env } from "@/env"
import { httpClient } from "@/lib/http/httpClient";
import { ICart } from "@/types/cart.type";
import { IPaginatedData } from "@/types/pagination.type";
import { cookies } from "next/headers";


const BACKEND_URL = env.BACKEND_URL;

const createCartWithCartItem = async ({ userId, mealId, quantity }: { userId: string, mealId: string, quantity: number }) => {

    const result = await httpClient.post(`${BACKEND_URL}/api/cart`, {
        user_id: userId, meal_id: mealId, quantity: quantity
    });

    return result;
}

const getUserCart = async (queryString?: string) => {
    const response = await httpClient.get<IPaginatedData<ICart>>(`${BACKEND_URL}/api/cart?${queryString}`);

    return response;
}

const deleteUserCartItem = async (cartId: string, mealId: string) => {
    const response = await httpClient.delete(`${env.NEXT_PUBLIC_BACKEND_URL}/api/cart/${cartId}`, {
        meal_id: mealId,
    });

    return response;
}

export const cartService = {
    createCartWithCartItem,
    getUserCart,
    deleteUserCartItem,
}