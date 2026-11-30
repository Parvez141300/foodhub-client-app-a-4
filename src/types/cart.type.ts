import { ICategory } from "./category.type";
import { ICuisine } from "./cuisine.type";
import { IDietery } from "./dietary.type";
import { IMeal } from "./meal.type";
import { IOrder } from "./order.type";

export interface ICart {
  id: string;
  user_id: string;
  created_at: Date;
  updated_at: Date;

  cartItems?: ICartItemWithMeal[];
  orders?: IOrder[];
}

export interface ICartItem {
  id: string;
  cart_id: string;
  meal_id: string;
  quantity: number;
  created_at: Date;

  cart?: ICart;
  meal?: IMeal;
}

export interface ICartItemWithMeal {
  id: string;
  cart_id: string;
  meal_id: string;
  quantity: number;
  created_at: Date;
  meal: IMeal & {
    category: ICategory;
    cuisine: ICuisine;
    dietery: IDietery;
  };
}