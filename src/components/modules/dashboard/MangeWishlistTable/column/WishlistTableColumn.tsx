// src/components/modules/dashboard/MangeWishlistTable/column/WishlistTableColumn.tsx
"use client";

import { DataTableFeatures } from "@/components/global/tables/TanStackDataTable/data-table-features";
import { IWishlistItemWithMeal } from "@/types/wishlist.type";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import Image from "next/image";
import { Trash2, ShoppingCart, Eye, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const columnHelper = createColumnHelper<
  DataTableFeatures,
  IWishlistItemWithMeal
>();

interface ColumnHandlers {
  onView: (item: IWishlistItemWithMeal) => void;
  onAddToCart: (item: IWishlistItemWithMeal) => void;
  onDelete: (item: IWishlistItemWithMeal) => void;
  /** meal_id currently being added to cart — drives the loading spinner */
  addingMealId?: string | null;
}

export const createWishlistTableColumn = (
  handlers: ColumnHandlers,
): ColumnDef<DataTableFeatures, IWishlistItemWithMeal, any>[] => [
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

  // ৪. Price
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

  // ৮. Stock
  columnHelper.accessor((row) => row.meal.stock, {
    id: "stock",
    header: "Stock",
    cell: ({ row }) => row.original.meal.stock,
  }),

  // ৯. Availability Status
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

  // ১০. Actions — View | Add to Cart | Delete
  columnHelper.display({
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const item = row.original;
      const isAdding = handlers.addingMealId === item.meal_id;
      const inStock = item.meal.is_available && item.meal.stock > 0;

      return (
        <div className="flex items-center gap-1">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => handlers.onView(item)}
            title="View meal"
            aria-label="View meal"
          >
            <Eye className="h-4 w-4" />
          </Button>

          <Button
            size="icon"
            variant="ghost"
            onClick={() => handlers.onAddToCart(item)}
            disabled={isAdding || !inStock}
            title={!inStock ? "Out of stock" : "Add to cart"}
            aria-label="Add to cart"
          >
            {isAdding ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShoppingCart className="h-4 w-4" />
            )}
          </Button>

          <Button
            size="icon"
            variant="ghost"
            onClick={() => handlers.onDelete(item)}
            title="Remove from wishlist"
            aria-label="Remove from wishlist"
            className="text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      );
    },
  }),
];
