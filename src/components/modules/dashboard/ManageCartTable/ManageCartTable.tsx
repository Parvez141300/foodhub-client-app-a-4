// src/components/modules/dashboard/ManageCartTable/ManageCartTable.tsx
"use client";

import { deleteUserCartItem, getUserCart } from "@/actions/cart.action";
import DeletePopUpDialog from "@/components/global/tables/TanStackDataTable/DeletePopUpDialog";
import TanStackDataTable from "@/components/global/tables/TanStackDataTable/TanStackDataTable";
import { Button } from "@/components/ui/button";
import { env } from "@/env";
import { useTableQueryParams } from "@/hooks/useTableQueryParams";
import { ICartItemWithMeal } from "@/types/cart.type";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
// ✅ Import helpers from the columns file — no separate pricing file needed
import { cartTableColumn, getPricing, taka } from "./column/CartTableColumn";

const ManageCartTable = ({ queryString }: { queryString: string }) => {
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

  const { data: cartResponse, isLoading } = useQuery({
    queryKey: ["user-cart", queryString],
    queryFn: () => getUserCart(queryString),
  });

  const cartItems = cartResponse?.data?.cartItems ?? [];
  const paginationMeta = cartResponse?.pagination;
  const cartId = cartResponse?.data?.id;

  const [deleting, setDeleting] = useState<ICartItemWithMeal | null>(null);

  const handleView = (item: ICartItemWithMeal) => {
    router.push(`${env.NEXT_PUBLIC_FRONTEND_URL}/meals/${item.meal_id}`);
  };

  const handleDelete = (item: ICartItemWithMeal) => {
    setDeleting(item);
  };

  // ============================================================
  // Totals — discount-aware
  // ============================================================
  const totals = cartItems.reduce(
    (acc, item) => {
      const { final, price, saving } = getPricing(item.meal);
      acc.subtotal += final * item.quantity;
      acc.originalSubtotal += price * item.quantity;
      acc.totalSaving += saving * item.quantity;
      acc.deliveryFee += Number(item.meal.delivery_fee ?? 0);
      return acc;
    },
    {
      subtotal: 0,
      originalSubtotal: 0,
      totalSaving: 0,
      deliveryFee: 0,
    },
  );

  const grandTotal = totals.subtotal + totals.deliveryFee;

  return (
    <>
      <div className="space-y-4">
        {/* ── Table ── */}
        <TanStackDataTable
          title="My Cart"
          description="Review items in your cart before checkout"
          columns={cartTableColumn}
          data={cartItems}
          isLoading={isLoading}
          emptyMessage="Your cart is empty"
          actions={{
            onView: handleView,
            onDelete: handleDelete,
          }}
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

        {/* ── Cart Summary ── */}
        {cartItems.length > 0 && (
          <div className="flex justify-end pt-4">
            <div className="w-full max-w-sm space-y-2">
              {/* Original subtotal — shown only when there's a discount */}
              {totals.totalSaving > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Original Subtotal:
                  </span>
                  <span className="font-medium text-muted-foreground line-through">
                    {taka(totals.originalSubtotal)}
                  </span>
                </div>
              )}

              {/* Effective subtotal */}
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal:</span>
                <span className="font-medium">{taka(totals.subtotal)}</span>
              </div>

              {/* You save */}
              {totals.totalSaving > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">You Save:</span>
                  <span className="font-medium text-green-600">
                    −{taka(totals.totalSaving)}
                  </span>
                </div>
              )}

              {/* Delivery */}
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Delivery Fee:</span>
                <span className="font-medium">
                  {totals.deliveryFee > 0 ? taka(totals.deliveryFee) : "Free"}
                </span>
              </div>

              {/* Grand Total */}
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between font-bold">
                  <span>Total:</span>
                  <span className="text-lg text-primary">
                    {taka(grandTotal)}
                  </span>
                </div>
              </div>

              <Button className="w-full" asChild>
                <Link href="/customer-dashboard/checkout">
                  Proceed to checkout
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* ── Delete Dialog ── */}
      <DeletePopUpDialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Delete Cart Item"
        itemName={`${deleting?.meal.title} from your cart`}
        deleteAction={() =>
          deleteUserCartItem(
            deleting?.cart_id ?? cartId ?? "",
            deleting?.meal_id as string,
          )
        }
        queryKey={["user-cart"]}
        successMessage="Item removed from cart successfully"
        errorMessage="Failed to remove item from cart"
      />
    </>
  );
};

export default ManageCartTable;
