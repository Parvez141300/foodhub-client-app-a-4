import { Delivery_Status } from "./enums";
import { IOrder } from "./order.type";
import { IRider } from "./rider.type";

export interface IDelivery {
  id: string;
  order_id: string;
  rider_id?: string | null;

  status: Delivery_Status;

  assigned_at?: Date | null;
  picked_up_at?: Date | null;
  delivered_at?: Date | null;

  created_at: Date;
  updated_at: Date;

  // Relations
  order?: IOrder;
  rider?: IRider | null;
}