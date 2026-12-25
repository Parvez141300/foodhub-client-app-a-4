import { IMeal } from "./meal.type";

export interface ICompareItem {
  id: string;
  compare_id: string;
  meal_id: string;
  created_at: string;
  /** full meal shape returned by backend include */
  meal?: IMeal;
}

export interface ICompare {
  id: string;
  user_id: string | null;
  session_id: string | null;
  created_at: string;
  updated_at: string;
  compareItems: ICompareItem[];
}