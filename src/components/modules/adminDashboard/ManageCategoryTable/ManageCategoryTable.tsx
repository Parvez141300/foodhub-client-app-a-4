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

  const [viewing, setViewing] = useState<ICategory | null>(null);
  const [deleting, setDeleting] = useState<ICategory | null>(null);

  const handleView = (data: ICategory) => {
    setViewing(data);
    router.push(`/dashboard/categories/${data.id}`);
  };

  const handleEdit = (data: ICategory) => {
    router.push(`/dashboard/categories/${data.id}/edit`);
  };

  const handleDelete = (data: ICategory) => {
    setDeleting(data);
  };

  console.log('categorise', categories);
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
          onClearFilters: () => clearFilterKeys(["search", "page", "limit"]),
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
