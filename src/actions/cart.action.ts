"use server";

import { cartService } from "@/services/cart.service";
import { updateTag } from "next/cache";

export const createCartWithCartItem = async ({ userId, mealId, quantity }: { userId: string, mealId: string, quantity: number }) => {
    const result = await cartService.createCartWithCartItem({ userId, mealId, quantity });

    return result;
}

export const deleteUserCartItem = async (cartId: string, mealId: string) => {
    const result = await cartService.deleteUserCartItem(cartId, mealId);
    return result;
}

export const getUserCart = async (queryString?: string) => {
    const result = await cartService.getUserCart(queryString);
    return result;
}