import { IUser } from "./auth";
import { Payout_Method, Payout_Status } from "./enums";

export interface IPayout {
  id: string;
  provider_id: string;
  amount: number;

  payout_method: Payout_Method;
  account_number: string;

  status: Payout_Status;
  transaction_id?: string | null;

  created_at: Date;
  processed_at?: Date | null;

  // Relations
  provider?: IUser;
}