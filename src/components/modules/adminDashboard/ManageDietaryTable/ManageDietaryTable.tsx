// src/components/modules/dashboard/ManageDietaryTable/ManageDietaryTable.tsx
"use client";

import { deleteDietary, getAllDietary } from "@/actions/dietary.action";
import TanStackDataTable from "@/components/global/tables/TanStackDataTable/TanStackDataTable";
import DeletePopUpDialog from "@/components/global/tables/TanStackDataTable/DeletePopUpDialog";
import { useTableQueryParams } from "@/hooks/useTableQueryParams";
import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import { dietaryTableColumn } from "./column/DietaryTableColumn";
import EditDietaryDialog from "./EditDietaryDialog";
import CreateDietaryDialog from "./CreateDietaryDialog";
import { IDietary } from "@/types/dietary.type";
import SortOrderFilter from "./filters/SortOrderFilter";

const ManageDietaryTable = ({ queryString }: { queryString: string }) => {
  const {
    page,
    limit,
    handlePageChange,
    handleLimitChange,
    searchValue,
    handleSearchChange,
    clearFilterKeys,
  } = useTableQueryParams();

  const { data: dietaryResponse, isLoading } = useQuery({
    queryKey: ["dietaries", queryString],
    queryFn: () => getAllDietary(queryString),
  });

  const dietaries = dietaryResponse?.data;
  const paginationMeta = dietaryResponse?.pagination;

  const [editing, setEditing] = useState<IDietary | null>(null);
  const [deleting, setDeleting] = useState<IDietary | null>(null);

  const handleEdit = (data: IDietary) => {
    setEditing(data);
  };

  const handleDelete = (data: IDietary) => {
    setDeleting(data);
  };

  return (
    <>
      <TanStackDataTable
        title="Dietaries"
        description="Manage all meal dietaries"
        data={dietaries || []}
        columns={dietaryTableColumn}
        isLoading={isLoading}
        emptyMessage="No dietaries found!"
        toolbar={{
          search: {
            value: searchValue,
            onChange: handleSearchChange,
            placeholder: "Search by dietary name...",
          },
          filters: (
            <>
              <SortOrderFilter />
            </>
          ),
          actions: (
            <>
              <CreateDietaryDialog />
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
      <EditDietaryDialog
        dietaryData={editing}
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
        title="Delete Dietary"
        itemName={`"${deleting?.name}" dietary`}
        deleteAction={() => deleteDietary(deleting?.id as string)}
        queryKey={["dietaries"]}
        successMessage="Dietary deleted successfully"
        errorMessage="Failed to delete dietary"
      />
    </>
  );
};

export default ManageDietaryTable;