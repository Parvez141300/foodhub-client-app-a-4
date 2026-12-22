"use client";

import TanStackDataTable from "@/components/global/tables/TanStackDataTable/TanStackDataTable";
import DeletePopUpDialog from "@/components/global/tables/TanStackDataTable/DeletePopUpDialog";
import { useTableQueryParams } from "@/hooks/useTableQueryParams";
import { IMeal } from "@/types/meal.type";
import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import { mealTableColumn } from "./column/MealTableColumn";
import { deleteUserMeal, getAllOrQueryUserMeal } from "@/actions/meal.action";
import AvailabilityFilter from "./filters/AvailabilityFilter";
import FeaturedFilter from "./filters/FeaturedFilter";
import CategoryFilter from "./filters/CategoryFilter";
import CuisineFilter from "./filters/CuisineFilter";
import OfficialFilter from "./filters/OfficialFilter";
import DietaryFilter from "./filters/DietaryFilter";
import SortOrderFilter from "./filters/SortOrderFilter";
import PriceRangeFilter from "./filters/PriceRangeFilter";
import { useRouter } from "next/navigation";

const ManageMealTable = ({ queryString }: { queryString: string }) => {
  const {
    page,
    limit,
    handlePageChange,
    handleLimitChange,
    searchValue,
    handleSearchChange,
    clearFilterKeys,
  } = useTableQueryParams();

  const { data: mealResponse, isLoading } = useQuery({
    queryKey: ["user-meals", queryString],
    queryFn: () => getAllOrQueryUserMeal(queryString),
  });

  const router = useRouter();

  const meals = mealResponse?.data;
  const paginationMeta = mealResponse?.pagination;

  // const [editing, setEditing] = useState<IMeal | null>(null);
  const [deleting, setDeleting] = useState<IMeal | null>(null);

  const handleView = (data: IMeal) => {
    console.log(data);
    window.open(`/meals/${data.id}`, "_blank", "noopener,noreferrer");
  };
  const handleEdit = (data: IMeal) => {
    router.push(`/admin-dashboard/edit-meal/${data.id}`);
  };
  const handleDelete = (data: IMeal) => setDeleting(data);

  return (
    <>
      <TanStackDataTable
        title="My Meals"
        description="Manage all your meals"
        data={meals || []}
        columns={mealTableColumn}
        isLoading={isLoading}
        emptyMessage="No meals found!"
        toolbar={{
          search: {
            value: searchValue,
            onChange: handleSearchChange,
            placeholder: "Search by meal title...",
          },
          filters: (
            <>
              <CategoryFilter />
              <CuisineFilter />
              <DietaryFilter />
              <AvailabilityFilter />
              <FeaturedFilter />
              <OfficialFilter />
              <SortOrderFilter />
              <PriceRangeFilter />
            </>
          ),
          actions: <>{/* <CreateMealDialog /> */}</>,
          onClearFilters: () =>
            clearFilterKeys([
              "search",
              "page",
              "limit",
              "sort_order",
              "is_available",
              "minPrice",
              "maxPrice",
            ]),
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

      {/* edit dialog */}
      {/* <EditMealDialog
        mealData={editing}
        open={!!editing}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      /> */}

      {/* delete dialog */}
      <DeletePopUpDialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Delete Meal"
        itemName={`"${deleting?.title}" meal`}
        deleteAction={() => deleteUserMeal(deleting?.id as string)}
        queryKey={["user-meals"]}
        successMessage="Meal deleted successfully"
        errorMessage="Failed to delete meal"
      />
    </>
  );
};

export default ManageMealTable;
