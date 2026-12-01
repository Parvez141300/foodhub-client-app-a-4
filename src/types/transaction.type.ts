import { Transaction_Status, Transaction_Type } from "./enums";
import { IWallet } from "./wallet.type";

export interface ITransaction {
  id: string;
  wallet_id: string;
  order_id?: string | null;
  amount: number;
  type: Transaction_Type;
  status: Transaction_Status;
  description?: string | null;

  created_at: Date;

  // Relations
  wallet?: IWallet;
}