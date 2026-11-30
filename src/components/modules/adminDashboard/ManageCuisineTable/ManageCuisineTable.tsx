// src/components/modules/dashboard/ManageCuisinesTable/ManageCuisineTable.tsx
"use client";

import { deleteCuisine, getAllCuisine } from "@/actions/cuisine.action";
import TanStackDataTable from "@/components/global/tables/TanStackDataTable/TanStackDataTable";
import DeletePopUpDialog from "@/components/global/tables/TanStackDataTable/DeletePopUpDialog";
import { useTableQueryParams } from "@/hooks/useTableQueryParams";
import { ICuisine } from "@/types/cuisine.type";
import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import { cuisineTableColumn } from "./column/CuisineTableColumn";
import EditCuisineDialog from "./EditCuisineDialog";
import CreateCuisineDialog from "./CreateCuisineDialog";
import SortOrderFilter from "./filters/SortOrderFilter";

const ManageCuisineTable = ({ queryString }: { queryString: string }) => {
  const {
    page,
    limit,
    handlePageChange,
    handleLimitChange,
    searchValue,
    handleSearchChange,
    clearFilterKeys,
  } = useTableQueryParams();

  const { data: cuisineResponse, isLoading } = useQuery({
    queryKey: ["cuisines", queryString],
    queryFn: () => getAllCuisine(queryString),
  });

  const cuisines = cuisineResponse?.data;
  const paginationMeta = cuisineResponse?.pagination;

  const [editing, setEditing] = useState<ICuisine | null>(null);
  const [deleting, setDeleting] = useState<ICuisine | null>(null);

  const handleEdit = (data: ICuisine) => {
    setEditing(data);
  };

  const handleDelete = (data: ICuisine) => {
    setDeleting(data);
  };

  return (
    <>
      <TanStackDataTable
        title="Cuisines"
        description="Manage all meal cuisines"
        data={cuisines || []}
        columns={cuisineTableColumn}
        isLoading={isLoading}
        emptyMessage="No cuisines found!"
        toolbar={{
          search: {
            value: searchValue,
            onChange: handleSearchChange,
            placeholder: "Search by cuisine name...",
          },
          filters: (
            <>
              <SortOrderFilter />
            </>
          ),
          actions: (
            <>
              <CreateCuisineDialog />
            </>
          ),
          onClearFilters: () =>
            clearFilterKeys(["search", "page", "limit", "sort_order"]),
        }}
        actions={{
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

      {/* edit dialog */}
      <EditCuisineDialog
        cuisineData={editing}
        open={!!editing}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      />

      {/* delete dialog */}
      <DeletePopUpDialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Delete Cuisine"
        itemName={`"${deleting?.name}" cuisine`}
        deleteAction={() => deleteCuisine(deleting?.id as string)}
        queryKey={["cuisines"]}
        successMessage="Cuisine deleted successfully"
        errorMessage="Failed to delete cuisine"
      />
    </>
  );
};

export default ManageCuisineTable;
