// src/components/modules/dashboard/ManageCategoriesTable/CategoryTable.tsx
"use client";

import { deleteCategory, getAllCategory } from "@/actions/category.action";
import TanStackDataTable from "@/components/global/tables/TanStackDataTable/TanStackDataTable";
import DeletePopUpDialog from "@/components/global/tables/TanStackDataTable/DeletePopUpDialog";
import { useTableQueryParams } from "@/hooks/useTableQueryParams";
import { ICategory } from "@/types/category.type";
import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { categoryTableColumn } from "./column/CategoryTableColumn";
import EditCategoryDialog from "./EditCategoryDialog";
import CreateCategoryDialog from "./CreateCategoryDialog";
import SortOrderFilter from "./filters/SortOrderFilter";

const ManageCategoryTable = ({ queryString }: { queryString: string }) => {
  const {
    page,
    limit,
    handlePageChange,
    handleLimitChange,
    searchValue,
    handleSearchChange,
    clearFilterKeys,
  } = useTableQueryParams();
  const router = useRouter();

  const { data: categoryResponse, isLoading } = useQuery({
    queryKey: ["categories", queryString],
    queryFn: () => getAllCategory(queryString),
  });

  const categories = categoryResponse?.data;
  const paginationMeta = categoryResponse?.pagination;

  const [editing, setEditing] = useState<ICategory | null>(null);
  const [deleting, setDeleting] = useState<ICategory | null>(null);

  const handleEdit = (data: ICategory) => {
    setEditing(data);
  };

  const handleDelete = (data: ICategory) => {
    setDeleting(data);
  };

  console.log("categorise", categories);
  return (
    <>
      <TanStackDataTable
        title="Categories"
        description="Manage all meal categories"
        data={categories || []}
        columns={categoryTableColumn}
        isLoading={isLoading}
        emptyMessage="No categories found!"
        toolbar={{
          search: {
            value: searchValue,
            onChange: handleSearchChange,
            placeholder: "Search by category name...",
          },
          filters: (
            <>
              <SortOrderFilter />
            </>
          ),
          actions: (
            <>
              <CreateCategoryDialog />
            </>
          ),
          onClearFilters: () => clearFilterKeys(["search", "page", "limit", "sort_order"]),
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
      <EditCategoryDialog
        categoryData={editing}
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
        title="Delete Category"
        itemName={`"${deleting?.name}" category`}
        deleteAction={() => deleteCategory(deleting?.id as string)}
        queryKey={["categories"]}
        successMessage="Category deleted successfully"
        errorMessage="Failed to delete category"
      />
    </>
  );
};

export default ManageCategoryTable;
