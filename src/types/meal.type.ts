import { IUser } from "./auth";
import { ICartItem } from "./cart.type";
import { ICategory } from "./category.type";
import { ICoupon } from "./coupon.type";
import { ICuisine } from "./cuisine.type";
import { IDietary } from "./dietary.type";
import { IOrderItem } from "./order.type";
import { IReview } from "./review.type";
import { IWishlistItemWithMeal } from "./wishlist.type";

export interface IMeal {
  id: string;
  provider_id: string;
  category_id: string;
  cuisine_id: string;
  dietery_id: string;

  title: string;
  slug: string;
  description: string;

  price: number;
  discount_price?: number | null;
  discount_start?: Date | null;
  discount_end?: Date | null;

  stock: number;
  sku?: string | null;
  is_available: boolean;
  is_featured: boolean;
  is_official: boolean;
  avg_rating: number;
  total_reviews: number;
  sold_count: number;

  delivery_fee: number;
  delivery_time?: string | null;

  image_url: string;

  created_at: Date;
  updated_at: Date;

  // Relations
  provider?: IUser;
  category?: ICategory;
  cuisine?: ICuisine;
  dietery?: IDietary;

  images?: IMealImage[];
  orderItems?: IOrderItem[];
  reviews?: IReview[];
  wishlistItems?: IWishlistItemWithMeal[];
  cartItems?: ICartItem[];
  coupons?: ICoupon[];
  tags: string[];
}

export interface IMealImage {
  id: string;
  meal_id: string;
  image_url: string;
  alt_text?: string | null;
  sort_order: number;

  // Relations
  meal?: IMeal;
}