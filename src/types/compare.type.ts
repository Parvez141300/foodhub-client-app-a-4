// src/types/compare.type.ts
import { IMeal } from "./meal.type"; // adjust import path if yours differs

export interface ICompareItem {
    id: string;
    compare_id: string;
    meal_id: string;
    created_at: string;
    meal?: IMeal; // included in GET response
}

export interface ICompare {
    id: string;
    user_id: string;
    created_at: string;
    updated_at: string;
    compareItems: ICompareItem[];
}