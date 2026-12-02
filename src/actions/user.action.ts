'use server';
import { userServices } from "@/services/user.service"
import { updateTag } from "next/cache";

export const getAllUser = async (queryString?: string) => {
    const result = await userServices.getAllUser(queryString);

    return result;
}

export const getCurrentUser = async () => {
    const result = await userServices.getSession();
    return result;
}

export const updateUserStatus = async (userId: string, userStatus: string) => {
    const result = await userServices.updateUserStatus(userId, userStatus);
    
    return result;
}

export const deleteUser = async (userId: string) => {
    const result = await userServices.deleteUser(userId);

    return result;
}