import { IUser } from "./auth";
import { Refund_Method, Refund_Status } from "./enums";
import { IOrder } from "./order.type";

export interface IRefund {
  id: string;
  order_id: string;
  customer_id: string;
  amount: number;
  reason: string;

  status: Refund_Status;
  refund_method: Refund_Method;

  transaction_id?: string | null;
  processed_at?: Date | null;

  created_at: Date;

  // Relations
  order?: IOrder;
  customer?: IUser;
}