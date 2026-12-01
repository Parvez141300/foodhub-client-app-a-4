import { IUser } from "./auth";
import { Link_Type, Payment_Gateway, Payment_Status, Slide_Type } from "./enums";

export interface IPromotion {
  id: string;
  provider_id?: string | null;

  image_url: string;
  title: string;
  subtitle?: string | null;
  button_text?: string | null;

  link_type: Link_Type;
  link_target: string;

  slide_type: Slide_Type;
  sort_order: number;

  is_paid: boolean;
  amount_paid: number;
  payment_gateway?: Payment_Gateway | null;
  transaction_id?: string | null;
  payment_status: Payment_Status;

  is_approved: boolean;
  start_date: Date;
  end_date: Date;

  created_at: Date;
  updated_at: Date;

  // Relations
  provider?: IUser | null;
}