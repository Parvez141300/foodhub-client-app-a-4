import { IUser } from "./auth";
import { ITransaction } from "./transaction.type";

export interface IWallet {
  id: string;
  user_id: string;
  balance: number;
  pending_balance: number;

  created_at: Date;
  updated_at: Date;

  // Relations
  user?: IUser;
  transactions?: ITransaction[];
}