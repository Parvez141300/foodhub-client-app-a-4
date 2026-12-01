import { ICart } from "./cart.type";
import { ICategory } from "./category.type";
import { ICuisine } from "./cuisine.type";
import { IDietary } from "./dietary.type";
import { UserRole } from "./enums";
import { IMeal } from "./meal.type";
import { IOrder } from "./order.type";
import { IPayout } from "./payout.type";
import { IProfile } from "./profile.type";
import { IPromotion } from "./promotion.type";
import { IRefund } from "./refund.type";
import { IReview } from "./review.type";
import { IRider } from "./rider.type";
import { IWallet } from "./wallet.type";
import { IWishlist } from "./wishlist.type";

export interface IUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  createdAt: Date;
  updatedAt: Date;
  role?: UserRole | null;
  phone?: string | null;
  is_active?: string | null;

  // Relations
  sessions?: ISession[];
  accounts?: IAccount[];
  profile?: IProfile | null;
  orders?: IOrder[];
  reviews?: IReview[];
  meals?: IMeal[];              // meals where this user is provider
  categories?: ICategory[];     // categories this user created
  cuisines?: ICuisine[];
  dieteries?: IDietary[];
  payouts?: IPayout[];
  promotions?: IPromotion[];
  rider?: IRider | null;
  wallet?: IWallet | null;
  cart?: ICart | null;
  wishlist?: IWishlist | null;
  refunds?: IRefund[];          // refunds where this user is customer
}

export interface ISession {
  id: string;
  expiresAt: Date;
  token: string;
  createdAt: Date;
  updatedAt: Date;
  ipAddress?: string | null;
  userAgent?: string | null;
  userId: string;

  user?: IUser;
}

export interface IAccount {
  id: string;
  accountId: string;
  providerId: string;
  userId: string;
  accessToken?: string | null;
  refreshToken?: string | null;
  idToken?: string | null;
  accessTokenExpiresAt?: Date | null;
  refreshTokenExpiresAt?: Date | null;
  scope?: string | null;
  password?: string | null;
  createdAt: Date;
  updatedAt: Date;

  user?: IUser;
}

export interface IVerification {
  id: string;
  identifier: string;
  value: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}