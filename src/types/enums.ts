export enum UserRole {
  ADMIN = "ADMIN",
  PROVIDER = "PROVIDER",
  CUSTOMER = "CUSTOMER",
  RIDER = "RIDER",
}

export enum Order_Status {
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  DELIVERED = "DELIVERED",
  CANCELLED = "CANCELLED",
}

export enum Payment_Gateway {
  CASH_ON_DELIVERY = "CASH_ON_DELIVERY",
  SSLCOMMERZ = "SSLCOMMERZ",
}

export enum Payment_Status {
  PENDING = "PENDING",
  SUCCESS = "SUCCESS",
  FAILED = "FAILED",
  CANCELLED = "CANCELLED",
  REFUNDED = "REFUNDED",
  PARTIALLY_REFUNDED = "PARTIALLY_REFUNDED",
}

export enum Discount_Type {
  PERCENTAGE = "PERCENTAGE",
  FIXED = "FIXED",
}

export enum Link_Type {
  MEAL = "MEAL",
  CATEGORY = "CATEGORY",
  COUPON = "COUPON",
  URL = "URL",
}

export enum Slide_Type {
  HERO = "HERO",
  PROMO = "PROMO",
}

export enum Delivery_Status {
  SEARCHING_RIDER = "SEARCHING_RIDER",
  ASSIGNED = "ASSIGNED",
  PICKED_UP = "PICKED_UP",
  DELIVERED = "DELIVERED",
  CANCELLED = "CANCELLED",
}

export enum Transaction_Type {
  ORDER_EARNING = "ORDER_EARNING",
  PLATFORM_FEE = "PLATFORM_FEE",
  WITHDRAWAL = "WITHDRAWAL",
  REFUND = "REFUND",
}

export enum Transaction_Status {
  PENDING = "PENDING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
}

export enum Payout_Method {
  SSLCOMMERZ = "SSLCOMMERZ",
  MANUAL = "MANUAL",
}

export enum Payout_Status {
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  COMPLETED = "COMPLETED",
  REJECTED = "REJECTED",
}

export enum Refund_Status {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  COMPLETED = "COMPLETED",
}

export enum Refund_Method {
  WALLET = "WALLET",
  ORIGINAL_GATEWAY = "ORIGINAL_GATEWAY",
}