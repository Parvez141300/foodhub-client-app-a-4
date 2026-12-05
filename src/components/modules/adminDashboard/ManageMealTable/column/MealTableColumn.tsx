"use client";

import { DataTableFeatures } from "@/components/global/tables/TanStackDataTable/data-table-features";
import { Badge } from "@/components/ui/badge";
import { IMeal } from "@/types/meal.type";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import Image from "next/image";

const columnHelper = createColumnHelper<DataTableFeatures, IMeal>();

const formatPrice = (amount: number) => `৳${amount.toLocaleString("en-BD")}`;

export const mealTableColumn: ColumnDef<DataTableFeatures, IMeal, any>[] = [
  // ১. Serial
  columnHelper.display({
    id: "serial",
    header: "SL",
    cell: (info) => info.row.index + 1,
  }),

  // ২. Image + Title + Slug
  columnHelper.accessor((row) => row.title, {
    id: "title",
    header: "Meal",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-muted">
          {row.original.image_url && (
            <Image
              src={row.original.image_url}
              alt={row.original.title}
              fill
              className="object-cover"
              sizes="40px"
            />
          )}
        </div>
        <div className="flex flex-col">
          <span className="font-medium line-clamp-1">{row.original.title}</span>
          <span className="text-xs text-muted-foreground line-clamp-1">
            {row.original.slug}
          </span>
        </div>
      </div>
    ),
  }),

  // ৩. Category
  columnHelper.accessor((row) => row.category?.name, {
    id: "category",
    header: "Category",
    cell: ({ row }) => row.original.category?.name ?? "-",
  }),

  // ৪. Cuisine
  columnHelper.accessor((row) => row.cuisine?.name, {
    id: "cuisine",
    header: "Cuisine",
    cell: ({ row }) => row.original.cuisine?.name ?? "-",
  }),

  // ৫. Provider (include থাকলে)
  columnHelper.accessor((row) => row.provider?.name, {
    id: "provider",
    header: "Provider",
    cell: ({ row }) => row.original.provider?.name ?? "-",
  }),

  // ৬. Price (discount থাকলে strikethrough)
  columnHelper.accessor((row) => row.price, {
    id: "price",
    header: "Price",
    cell: ({ row }) => {
      const { price, discount_price } = row.original;
      if (discount_price != null && discount_price < price) {
        return (
          <div className="flex flex-col">
            <span className="font-medium">{formatPrice(discount_price)}</span>
            <span className="text-xs line-through text-muted-foreground">
              {formatPrice(price)}
            </span>
          </div>
        );
      }
      return <span className="font-medium">{formatPrice(price)}</span>;
    },
  }),

  // ৭. Stock
  columnHelper.accessor((row) => row.stock, {
    id: "stock",
    header: "Stock",
    cell: ({ row }) => row.original.stock,
  }),

  // ৮. Sold
  columnHelper.accessor((row) => row.sold_count, {
    id: "sold_count",
    header: "Sold",
    cell: ({ row }) => row.original.sold_count,
  }),

  // ৯. Rating
  columnHelper.accessor((row) => row.avg_rating, {
    id: "rating",
    header: "Rating",
    cell: ({ row }) => (
      <div className="flex items-center gap-1 text-sm">
        <span>⭐</span>
        <span>{row.original.avg_rating.toFixed(1)}</span>
        <span className="text-xs text-muted-foreground">
          ({row.original.total_reviews})
        </span>
      </div>
    ),
  }),

  // ১০. Status
  columnHelper.accessor((row) => row.is_available, {
    id: "is_available",
    header: "Status",
    cell: ({ row }) =>
      row.original.is_available ? (
        <Badge>Available</Badge>
      ) : (
        <Badge variant="destructive">Unavailable</Badge>
      ),
  }),

  // ১১. Tags (Official / Featured)
  columnHelper.display({
    id: "tags",
    header: "Tags",
    cell: ({ row }) => {
      const { is_official, is_featured } = row.original;
      if (!is_official && !is_featured) return "-";
      return (
        <div className="flex flex-wrap gap-1">
          {is_official && <Badge>Official</Badge>}
          {is_featured && <Badge variant="secondary">Featured</Badge>}
        </div>
      );
    },
  }),

  // ১২. Created At
  columnHelper.accessor((row) => row.created_at, {
    id: "created_at",
    header: "Created At",
    cell: ({ row }) =>
      new Date(row.original.created_at).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
  }),

  // ১৩. Updated At
  columnHelper.accessor((row) => row.updated_at, {
    id: "updated_at",
    header: "Updated At",
    cell: ({ row }) =>
      new Date(row.original.updated_at).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
  }),
];
