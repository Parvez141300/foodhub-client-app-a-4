"use client";

import { createCartWithCartItem } from "@/actions/cart.action";
import {
  deleteUserWishListItem,
  getUserWishlist,
} from "@/actions/wishlist.action";
import { getCurrentUser } from "@/actions/user.action";
import TanStackDataTable from "@/components/global/tables/TanStackDataTable/TanStackDataTable";
import { useTableQueryParams } from "@/hooks/useTableQueryParams";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useState } from "react";
import { createWishlistTableColumn } from "./column/WishlistTableColumn";
import { IWishlistItemWithMeal } from "@/types/wishlist.type";
import { useRouter } from "next/navigation";
import { env } from "@/env";
import DeletePopUpDialog from "@/components/global/tables/TanStackDataTable/DeletePopUpDialog";
import { Roles } from "@/constants/roles";
import { toast } from "sonner";

const ManageWishlistTable = ({ queryString }: { queryString: string }) => {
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
  const queryClient = useQueryClient();

  // ============================================================
  // Current user — needed to build the cart mutation payload
  // ============================================================
  const { data: userData } = useQuery({
    queryKey: ["current-user"],
    queryFn: async () => (await getCurrentUser())?.user ?? null,
    staleTime: 5 * 60 * 1000,
  });

  // ============================================================
  // Wishlist data
  // ============================================================
  const { data: wishlistResponse, isLoading } = useQuery({
    queryKey: ["user-wishlist", queryString],
    queryFn: () => getUserWishlist(queryString),
  });

  const wishlistData = wishlistResponse;
  const wishlistItems = wishlistData?.data?.wishlistItems;
  const paginationMeta = wishlistData?.pagination;

  // ============================================================
  // Local state
  // ============================================================
  const [deleting, setDeleting] = useState<IWishlistItemWithMeal | null>(null);
  /** meal_id currently being added to cart — drives the row spinner */
  const [addingMealId, setAddingMealId] = useState<string | null>(null);

  // ============================================================
  // Add-to-cart mutation
  // ============================================================
  const addToCartMutation = useMutation({
    mutationFn: ({ userId, mealId }: { userId: string; mealId: string }) =>
      createCartWithCartItem({ userId, mealId, quantity: 1 }),
    onMutate: () => ({ toastId: toast.loading("Adding to cart") }),
    onSuccess: (result: any, _vars, ctx) => {
      if (result?.id) {
        toast.success("Added to cart", { id: ctx?.toastId });
        queryClient.invalidateQueries({ queryKey: ["user-cart"] });
      } else {
        toast.error("Failed to add to cart", { id: ctx?.toastId });
      }
    },
    onError: (error: any, _vars, ctx) => {
      toast.error(error?.message || "Failed to add to cart", {
        id: ctx?.toastId,
      });
    },
    onSettled: () => setAddingMealId(null),
  });

  // ============================================================
  // Handlers
  // ============================================================
  const handleView = (data: IWishlistItemWithMeal) => {
    router.push(`${env.NEXT_PUBLIC_FRONTEND_URL}/meals/${data.meal_id}`);
  };

  const handleAddToCart = (data: IWishlistItemWithMeal) => {
    if (!userData?.id) {
      return toast.error("Please log in to add to cart");
    }
    if (userData.role !== Roles.CUSTOMER) {
      return toast.error(
        `Only customers can add to cart (you are ${userData.role})`,
      );
    }
    if (!data.meal.is_available || data.meal.stock <= 0) {
      return toast.error("This meal is out of stock");
    }
    setAddingMealId(data.meal_id);
    addToCartMutation.mutate({ userId: userData.id, mealId: data.meal_id });
  };

  const handleDelete = (data: IWishlistItemWithMeal) => {
    setDeleting(data);
  };

  // ============================================================
  // Columns — factory re-created when the loading state changes
  //   (cheap for a small wishlist table)
  // ============================================================
  const columns = createWishlistTableColumn({
    onView: handleView,
    onAddToCart: handleAddToCart,
    onDelete: handleDelete,
    addingMealId,
  });

  return (
    <>
      <TanStackDataTable
        title="Wish List"
        description="Manage your wish list"
        data={wishlistItems || []}
        columns={columns}
        isLoading={isLoading}
        emptyMessage="No Wish list found!"
        toolbar={{
          search: {
            value: searchValue,
            onChange: handleSearchChange,
            placeholder: "Search by meal title...",
          },
          onClearFilters: () => clearFilterKeys(["search", "page", "limit"]),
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
        title="Delete Wishlist item"
        itemName={`${deleting?.meal.title} meal from wish list`}
        deleteAction={() =>
          deleteUserWishListItem(
            deleting?.wishlist_id as string,
            deleting?.meal_id as string,
          )
        }
        queryKey={["user-wishlist"]}
        successMessage="deleted from wishlist successfully"
        errorMessage="Failed to delete from wishlist"
      />
    </>
  );
};

export default ManageWishlistTable;
