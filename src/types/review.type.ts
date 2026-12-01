import { IUser } from "./auth";
import { IMeal } from "./meal.type";


export interface IReview {
  id: string;
  author_id: string;
  meal_id: string;
  rating?: number | null;
  comment: string;

  parent_id?: string | null;

  created_at: Date;
  updated_at: Date;

  // Relations
  user?: IUser;
  meal?: IMeal;
  parent?: IReview | null;
  replies?: IReview[];
}
