// src/components/modules/dashboard/ManageCartTable/column/CartTableColumn.tsx
"use client";

import { DataTableFeatures } from "@/components/global/tables/TanStackDataTable/data-table-features";
import { ICartItemWithMeal } from "@/types/cart.type";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import Image from "next/image";

// ============================================================
// Pricing helpers (inlined — no separate file)
// ============================================================
export interface IMealDiscount {
  price: number;
  discount_price?: number | null;
  discount_start?: string | Date | null;
  discount_end?: string | Date | null;
}

export interface IPriceInfo {
  /** Original list price */
  price: number;
  /** Final effective price (discounted if active) */
  final: number;
  /** Discount percentage 0–100 */
  off: number;
  /** true when a discount is active */
  hasDiscount: boolean;
  /** Amount saved per unit */
  saving: number;
}

/**
 * Compute effective pricing for a meal.
 * `discount_price` is the FINAL selling price when a discount is active.
 */
export function getPricing(meal: IMealDiscount): IPriceInfo {
  const price = Number(meal.price ?? 0);
  const sale = Number(meal.discount_price ?? 0);
  const now = Date.now();
  const active =
    sale > 0 &&
    sale < price &&
    (!meal.discount_start || new Date(meal.discount_start).getTime() <= now) &&
    (!meal.discount_end || new Date(meal.discount_end).getTime() >= now);

  return {
    price,
    final: active ? sale : price,
    off: active ? Math.round((1 - sale / price) * 100) : 0,
    hasDiscount: active,
    saving: active ? price - sale : 0,
  };
}

/** Format a number as ৳ with thousand separators */
export function taka(n: number) {
  return `৳${Number(n).toLocaleString("en-US")}`;
}

// ============================================================
// Columns
// ============================================================
const columnHelper = createColumnHelper<DataTableFeatures, ICartItemWithMeal>();

export const cartTableColumn: ColumnDef<
  DataTableFeatures,
  ICartItemWithMeal,
  any
>[] = [
  // ১. Serial
  columnHelper.display({
    id: "serial",
    header: "SL",
    cell: (info) => info.row.index + 1,
  }),

  // ২. Meal Image
  columnHelper.display({
    id: "image",
    header: "Image",
    cell: ({ row }) => {
      const { image_url, title } = row.original.meal;
      return (
        <div className="relative h-12 w-12 overflow-hidden rounded-md border">
          <Image
            src={image_url}
            alt={title}
            fill
            sizes="48px"
            className="object-cover"
          />
        </div>
      );
    },
  }),

  // ৩. Meal Title
  columnHelper.accessor((row) => row.meal.title, {
    id: "title",
    header: "Meal",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.meal.title}</span>
    ),
  }),

  // ৪. Unit Price — effective price + strikethrough when discounted
  columnHelper.accessor((row) => row.meal.price, {
    id: "price",
    header: "Price",
    cell: ({ row }) => {
      const { final, price, hasDiscount, off } = getPricing(row.original.meal);
      return (
        <div className="flex flex-col">
          <span className="font-medium">{taka(final)}</span>
          {hasDiscount && (
            <span className="text-xs text-muted-foreground">
              <span className="line-through">{taka(price)}</span>
              <span className="ml-1 text-destructive">-{off}%</span>
            </span>
          )}
        </div>
      );
    },
  }),

  // ৫. Category
  columnHelper.accessor((row) => row.meal.category?.name, {
    id: "category",
    header: "Category",
    cell: ({ row }) => row.original.meal.category?.name ?? "-",
  }),

  // ৬. Cuisine
  columnHelper.accessor((row) => row.meal.cuisine?.name, {
    id: "cuisine",
    header: "Cuisine",
    cell: ({ row }) => row.original.meal.cuisine?.name ?? "-",
  }),

  // ৭. Dietery
  columnHelper.accessor((row) => row.meal.dietery?.name, {
    id: "dietery",
    header: "Dietery",
    cell: ({ row }) => row.original.meal.dietery?.name ?? "-",
  }),

  // ৮. Quantity
  columnHelper.accessor((row) => row.quantity, {
    id: "quantity",
    header: "Quantity",
    cell: ({ row }) => (
      <span className="inline-flex items-center rounded-md border px-2 py-1 text-sm font-medium">
        {row.original.quantity}
      </span>
    ),
  }),

  // ৯. Subtotal — effective × quantity + saved amount
  columnHelper.display({
    id: "subtotal",
    header: "Subtotal",
    cell: ({ row }) => {
      const { final, price, hasDiscount, saving } = getPricing(
        row.original.meal,
      );
      const { quantity } = row.original;
      const subtotal = final * quantity;
      const originalTotal = price * quantity;
      const savedTotal = saving * quantity;

      return (
        <div className="flex flex-col">
          <span className="font-semibold">{taka(subtotal)}</span>
          {hasDiscount && savedTotal > 0 && (
            <span className="text-xs text-muted-foreground">
              <span className="line-through">{taka(originalTotal)}</span>
              <span className="ml-1 text-green-600">
                save {taka(savedTotal)}
              </span>
            </span>
          )}
        </div>
      );
    },
  }),

  // ১০. Stock
  columnHelper.accessor((row) => row.meal.stock, {
    id: "stock",
    header: "Stock",
    cell: ({ row }) => row.original.meal.stock,
  }),

  // ১১. Availability Status
  columnHelper.accessor((row) => row.meal.is_available, {
    id: "status",
    header: "Status",
    cell: ({ row }) => {
      const available = row.original.meal.is_available;
      return (
        <span
          className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
            available
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {available ? "Available" : "Out of Stock"}
        </span>
      );
    },
  }),
];
