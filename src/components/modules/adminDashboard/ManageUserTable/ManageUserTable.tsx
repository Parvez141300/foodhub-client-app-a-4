"use client";

import TanStackDataTable from "@/components/global/tables/TanStackDataTable/TanStackDataTable";
import DeletePopUpDialog from "@/components/global/tables/TanStackDataTable/DeletePopUpDialog";
import { useTableQueryParams } from "@/hooks/useTableQueryParams";
import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import { userTableColumn } from "./column/UserTableColumn";
import { IUser } from "@/types/auth";
import { getAllUser } from "@/actions/user.action";
import ViewUserDialog from "./ViewUserDialog";
import EditUserStatusDialog from "./EditUserStatusDialog";

const ManageUserTable = ({ queryString }: { queryString: string }) => {
  const {
    page,
    limit,
    handlePageChange,
    handleLimitChange,
    searchValue,
    handleSearchChange,
    clearFilterKeys,
  } = useTableQueryParams();

  const { data: userResponse, isLoading } = useQuery({
    queryKey: ["users", queryString],
    queryFn: () => getAllUser(queryString),
  });

  const users = userResponse?.data;
  const paginationMeta = userResponse?.pagination;

  const [viewing, setViewing] = useState<IUser | null>(null);
  const [editing, setEditing] = useState<IUser | null>(null);
  const [deleting, setDeleting] = useState<IUser | null>(null);

  const handleView = (data: IUser) => setViewing(data);
  const handleEdit = (data: IUser) => setEditing(data);
  const handleDelete = (data: IUser) => setDeleting(data);

  return (
    <>
      <TanStackDataTable
        title="Users"
        description="Manage all users"
        data={users || []}
        columns={userTableColumn}
        isLoading={isLoading}
        emptyMessage="No users found!"
        toolbar={{
          search: {
            value: searchValue,
            onChange: handleSearchChange,
            placeholder: "Search by name or email...",
          },
          // filters: <RoleFilter />,
          onClearFilters: () =>
            clearFilterKeys(["search", "page", "limit", "role"]),
        }}
        actions={{
          onView: handleView,
          onEdit: handleEdit,
          onDelete: handleDelete,
        }}
        pagination={
          paginationMeta
            ? {
                page,
                limit,
                total: paginationMeta.total,
                totalPages: paginationMeta.totalPage,
                onPageChange: handlePageChange,
                onLimitChange: handleLimitChange,
              }
            : undefined
        }
      />
      <ViewUserDialog
        userData={viewing}
        open={!!viewing}
        onOpenChange={(open) => {
          if (!open) setViewing(null);
        }}
      />

      <EditUserStatusDialog
        userData={editing}
        open={!!editing}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      />

      {/* <DeletePopUpDialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Delete User"
        itemName={`"${deleting?.name}" user`}
        deleteAction={() => userServices.deleteUser(deleting?.id as string)}
        queryKey={["users"]}
        successMessage="User deleted successfully"
        errorMessage="Failed to delete user"
      /> */}
    </>
  );
};

export default ManageUserTable;
