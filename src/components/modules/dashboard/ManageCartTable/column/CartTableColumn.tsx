// src/components/modules/dashboard/ManageCartTable/column/CartTableColumn.tsx
"use client";

import { DataTableFeatures } from "@/components/global/tables/TanStackDataTable/data-table-features";
import { ICartItemWithMeal } from "@/types/cart.type";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import Image from "next/image";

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

  // ৪. Unit Price
  columnHelper.accessor((row) => row.meal.price, {
    id: "price",
    header: "Price",
    cell: ({ row }) => `৳${row.original.meal.price}`,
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

  // ৯. Subtotal (price × quantity)
  columnHelper.display({
    id: "subtotal",
    header: "Subtotal",
    cell: ({ row }) => {
      const { price } = row.original.meal;
      const { quantity } = row.original;
      return <span className="font-semibold">৳{price * quantity}</span>;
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
