import { IUser } from "./auth";
import { ICart } from "./cart.type";
import { IDelivery } from "./delivery.type";
import { Order_Status, Payment_Gateway, Payment_Status } from "./enums";
import { IMeal } from "./meal.type";
import { IRefund } from "./refund.type";

export interface IOrder {
  id: string;
  user_id: string;
  cart_id?: string | null;

  name: string;
  phone: string;
  division: string;
  district: string;
  thana: string;
  area: string;
  street?: string | null;
  postal_code?: string | null;

  order_status: Order_Status;

  subtotal: number;
  discount_amount: number;
  delivery_fee: number;
  total_price: number;
  platform_commission: number;
  provider_earning: number;
  is_payment_released: boolean;
  coupon_code?: string | null;

  payment_gateway?: Payment_Gateway | null;
  payment_status: Payment_Status;

  transaction_id?: string | null;
  val_id?: string | null;
  bank_tran_id?: string | null;
  amount_paid: number;
  refunded_amount: number;
  paid_at?: Date | null;

  created_at: Date;

  // Relations
  orderItems?: IOrderItem[];
  user?: IUser;
  cart?: ICart | null;
  delivery?: IDelivery | null;
  refunds?: IRefund[];
}

export interface IOrderItem {
  id: string;
  order_id: string;
  meal_id: string;
  quantity: number;
  price: number;

  // Relations
  order?: IOrder;
  meal?: IMeal;
}