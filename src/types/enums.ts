export enum UserRole {
  ADMIN = "ADMIN",
  PROVIDER = "PROVIDER",
  CUSTOMER = "CUSTOMER",
  RIDER = "RIDER",
}

export enum OrderStatus {
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  DELIVERED = "DELIVERED",
  CANCELLED = "CANCELLED",
}

export enum PaymentGateway {
  CASH_ON_DELIVERY = "CASH_ON_DELIVERY",
  SSLCOMMERZ = "SSLCOMMERZ",
}

export enum PaymentStatus {
  PENDING = "PENDING",
  SUCCESS = "SUCCESS",
  FAILED = "FAILED",
  CANCELLED = "CANCELLED",
  REFUNDED = "REFUNDED",
  PARTIALLY_REFUNDED = "PARTIALLY_REFUNDED",
}

export enum DiscountType {
  PERCENTAGE = "PERCENTAGE",
  FIXED = "FIXED",
}

export enum LinkType {
  MEAL = "MEAL",
  CATEGORY = "CATEGORY",
  COUPON = "COUPON",
  URL = "URL",
}

export enum SlideType {
  HERO = "HERO",
  PROMO = "PROMO",
}

export enum DeliveryStatus {
  SEARCHING_RIDER = "SEARCHING_RIDER",
  ASSIGNED = "ASSIGNED",
  PICKED_UP = "PICKED_UP",
  DELIVERED = "DELIVERED",
  CANCELLED = "CANCELLED",
}

export enum TransactionType {
  ORDER_EARNING = "ORDER_EARNING",
  PLATFORM_FEE = "PLATFORM_FEE",
  WITHDRAWAL = "WITHDRAWAL",
  REFUND = "REFUND",
}

export enum TransactionStatus {
  PENDING = "PENDING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
}

export enum PayoutMethod {
  SSLCOMMERZ = "SSLCOMMERZ",
  MANUAL = "MANUAL",
}

export enum PayoutStatus {
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  COMPLETED = "COMPLETED",
  REJECTED = "REJECTED",
}

export enum RefundStatus {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  COMPLETED = "COMPLETED",
}

export enum RefundMethod {
  WALLET = "WALLET",
  ORIGINAL_GATEWAY = "ORIGINAL_GATEWAY",
}