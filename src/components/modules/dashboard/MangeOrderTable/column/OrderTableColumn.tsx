// src/components/modules/dashboard/ManageOrderTable/column/OrderTableColumn.tsx
"use client";

import { DataTableFeatures } from "@/components/global/tables/TanStackDataTable/data-table-features";
import { PaymentGateway } from "@/types/enums";
import { IMeal } from "@/types/meal.type";
import { IOrder, IOrderItem } from "@/types/order.type";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import { Eye } from "lucide-react";
import Link from "next/link";


const columnHelper = createColumnHelper<DataTableFeatures, IOrder>();

// ── Status color maps ────────────────────────────────────────
const orderStatusStyles: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-700",
  PROCESSING: "bg-blue-100 text-blue-700",
  DELIVERED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
};

const paymentStatusStyles: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-700",
  SUCCESS: "bg-green-100 text-green-700",
  FAILED: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-700",
  REFUNDED: "bg-orange-100 text-orange-700",
  PARTIALLY_REFUNDED: "bg-orange-100 text-orange-700",
};

// ── Columns ──────────────────────────────────────────────────
export const orderTableColumn: ColumnDef<
  DataTableFeatures,
  IOrder,
  any
>[] = [
  // ১. Serial
  columnHelper.display({
    id: "serial",
    header: "SL",
    cell: (info) => info.row.index + 1,
  }),

  // ২. Order ID (short)
  columnHelper.accessor((row) => row.id, {
    id: "orderId",
    header: "Order ID",
    cell: ({ row }) => (
      <span className="font-mono text-xs">
        #{row.original.id.slice(0, 8).toUpperCase()}
      </span>
    ),
  }),

  // ৩. Items summary (first item + "X more")
  columnHelper.display({
    id: "items",
    header: "Items",
    cell: ({ row }) => {
      const items = row.original.orderItems ?? [];
      if (items.length === 0) {
        return <span className="text-muted-foreground">-</span>;
      }

      const first = items[0];
      const totalQty = items.reduce((sum, i) => sum + i.quantity, 0);
      const extra = items.length - 1;

      return (
        <div className="flex flex-col">
          <span className="font-medium">
            {first.meal?.title ?? "Unknown"} × {first.quantity}
          </span>
          {extra > 0 && (
            <span className="text-xs text-muted-foreground">
              +{extra} more (Total {totalQty} items)
            </span>
          )}
        </div>
      );
    },
  }),

  // ৪. Total price
  columnHelper.accessor((row) => row.total_price, {
    id: "total",
    header: "Total",
    cell: ({ row }) => (
      <span className="font-semibold">৳{row.original.total_price}</span>
    ),
  }),

  // ৫. Order status
  columnHelper.accessor((row) => row.order_status, {
    id: "orderStatus",
    header: "Order Status",
    cell: ({ row }) => {
      const status = row.original.order_status;
      return (
        <span
          className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
            orderStatusStyles[status] ?? "bg-gray-100 text-gray-700"
          }`}
        >
          {status}
        </span>
      );
    },
  }),

  // ৬. Payment status
  columnHelper.accessor((row) => row.payment_status, {
    id: "paymentStatus",
    header: "Payment",
    cell: ({ row }) => {
      const status = row.original.payment_status;
      return (
        <span
          className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
            paymentStatusStyles[status] ?? "bg-gray-100 text-gray-700"
          }`}
        >
          {status}
        </span>
      );
    },
  }),

  // ৭. Payment method
  columnHelper.accessor((row) => row.payment_gateway, {
    id: "paymentGateway",
    header: "Method",
    cell: ({ row }) => {
      const gateway = row.original.payment_gateway;
      if (!gateway) return <span className="text-muted-foreground">-</span>;
      return (
        <span className="text-xs">
          {gateway === PaymentGateway.CASH_ON_DELIVERY
            ? PaymentGateway.CASH_ON_DELIVERY
            : PaymentGateway.SSLCOMMERZ}
        </span>
      );
    },
  }),

  // ৮. Ship to (name + phone)
  columnHelper.display({
    id: "shipping",
    header: "Ship To",
    cell: ({ row }) => (
      <div className="flex flex-col">
        <span className="font-medium">{row.original.name}</span>
        <span className="text-xs text-muted-foreground">
          {row.original.phone}
        </span>
      </div>
    ),
  }),

  // ৯. Created at
  columnHelper.accessor((row) => row.created_at, {
    id: "createdAt",
    header: "Date",
    cell: ({ row }) => {
      const date = new Date(row.original.created_at);
      return (
        <span className="text-xs">
          {date.toLocaleDateString("en-GB")}{" "}
          <span className="text-muted-foreground">
            {date.toLocaleTimeString("en-GB", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </span>
      );
    },
  }),

  // ১০. View action
  // columnHelper.display({
  //   id: "view",
  //   header: "Action",
  //   cell: ({ row }) => (
  //     <Link
  //       href={`/customer-dashboard/my-orders/${row.original.id}`}
  //       className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-primary hover:bg-primary/10"
  //     >
  //       <Eye className="h-3.5 w-3.5" />
  //       View
  //     </Link>
  //   ),
  // }),
];
