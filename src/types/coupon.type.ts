import { Discount_Type } from "./enums";
import { IMeal } from "./meal.type";

export interface ICoupon {
  id: string;
  code: string;
  description?: string | null;

  discount_type: Discount_Type;
  discount_value: number;

  min_order_amount?: number | null;
  max_discount?: number | null;

  start_date: Date;
  end_date: Date;
  is_active: boolean;

  usage_limit?: number | null;
  used_count: number;
  per_user_limit: number;

  can_stack_with_product_discount: boolean;

  meal_id?: string | null;
  provider_id?: string | null;

  created_at: Date;
  updated_at: Date;

  // Relations
  meal?: IMeal | null;
  usages?: ICouponUsage[];
}

export interface ICouponUsage {
  id: string;
  coupon_id: string;
  user_id: string;
  order_id: string;
  used_at: Date;

  // Relations
  coupon?: ICoupon;
}