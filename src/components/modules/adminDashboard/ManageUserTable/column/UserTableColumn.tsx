"use client";

import { DataTableFeatures } from "@/components/global/tables/TanStackDataTable/data-table-features";
import { Badge } from "@/components/ui/badge";
import { IUser } from "@/types/auth";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";

const columnHelper = createColumnHelper<DataTableFeatures, IUser>();

export const userTableColumn: ColumnDef<DataTableFeatures, IUser, any>[] = [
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

  // ৩. Email
  columnHelper.accessor((row) => row.email, {
    id: "email",
    header: "Email",
    cell: ({ row }) => row.original.email,
  }),

  // ৪. Phone (Profile.phone priority, fallback User.phone)
  columnHelper.accessor((row) => row.profile?.phone ?? row.phone, {
    id: "phone",
    header: "Phone",
    cell: ({ row }) => row.original.profile?.phone ?? row.original.phone ?? "-",
  }),

  // ৫. Role
  columnHelper.accessor((row) => row.role, {
    id: "role",
    header: "Role",
    cell: ({ row }) => {
      const role = row.original.role;
      if (!role) return "-";
      return <Badge>{role}</Badge>;
    },
  }),

  // ৬. Status (boolean)
  columnHelper.accessor((row) => row.is_active, {
    id: "is_active",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.is_active;
      if (!status) return "-";
      return status === "ACTIVE" ? (
        <Badge>{status}</Badge>
      ) : (
        <Badge variant="destructive">{status}</Badge>
      );
    },
  }),

  // ৭. Email Verified
  columnHelper.accessor((row) => row.emailVerified, {
    id: "email_verified",
    header: "Verified",
    cell: ({ row }) => (row.original.emailVerified ? "Yes" : "No"),
  }),

  // ৮. Address (Profile)
  columnHelper.accessor((row) => row.profile?.division, {
    id: "address",
    header: "Address",
    cell: ({ row }) => {
      const p = row.original.profile;
      if (!p) return "-";
      return `${p.division} › ${p.district}`;
    },
  }),

  // ৯. Rider Status
  columnHelper.accessor((row) => row.rider?.is_online, {
    id: "rider_status",
    header: "Rider",
    cell: ({ row }) => {
      const rider = row.original.rider;
      if (!rider) return "-";
      return rider.is_online ? (
        <Badge>Online</Badge>
      ) : (
        <Badge variant="secondary">Offline</Badge>
      );
    },
  }),

  // ১০. Created At
  columnHelper.accessor((row) => row.createdAt, {
    id: "created_at",
    header: "Created At",
    cell: ({ row }) =>
      new Date(row.original.createdAt).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
  }),

  // ১১. Updated At
  columnHelper.accessor((row) => row.updatedAt, {
    id: "updated_at",
    header: "Updated At",
    cell: ({ row }) =>
      new Date(row.original.updatedAt).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
  }),
];
