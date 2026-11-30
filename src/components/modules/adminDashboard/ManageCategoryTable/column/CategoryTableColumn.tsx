// src/components/modules/dashboard/ManageCategoriesTable/CategoryTableColumn.tsx
"use client";

import { DataTableFeatures } from "@/components/global/tables/TanStackDataTable/data-table-features";
import { Badge } from "@/components/ui/badge";
import { ICategory } from "@/types/category.type";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";

const columnHelper = createColumnHelper<DataTableFeatures, ICategory>();

export const categoryTableColumn: ColumnDef<
  DataTableFeatures,
  ICategory,
  any
>[] = [
  // ১. Serial
  columnHelper.display({
    id: "serial",
    header: "SL",
    cell: (info) => info.row.index + 1,
  }),

  // ২. Name
  columnHelper.accessor((row) => row.name, {
    id: "name",
    header: "Name",
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
  }),

  // ৩. Creator
  columnHelper.accessor((row) => row.creator?.name, {
    id: "creator",
    header: "Created By",
    cell: ({ row }) => row.original.creator?.name ?? "-",
  }),

  // ৪. Creator Role
  columnHelper.accessor((row) => row.creator?.role, {
    id: "creator_role",
    header: "Role",
    cell: ({ row }) => {
      const role = row.original.creator?.role;
      if (!role) return "-";
      return <Badge>{role}</Badge>;
    },
  }),

  // ৫. Meals Count
  columnHelper.accessor((row) => row.meals?.length ?? 0, {
    id: "meals_count",
    header: "Meals",
    cell: ({ row }) => row.original.meals?.length ?? 0,
  }),

  // ৬. Created At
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
  // ৬. Updated At
  columnHelper.accessor((row) => row.updated_at, {
    id: "udpated_at",
    header: "Updated At",
    cell: ({ row }) =>
      new Date(row.original.updated_at).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
  }),
];
