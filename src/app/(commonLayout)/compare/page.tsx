"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { GitCompareArrows } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  getUserCompare,
  deleteUserCompareItem,
} from "@/actions/compare.action";
import MealCompareTable, {
} from "@/components/modules/compare/MealCompareTable";
import MealCompareSkeleton from "@/components/modules/compare/MealCompareSkeleton";

const ComparePage = () => {
  const queryClient = useQueryClient();
  const [removingMealId, setRemovingMealId] = useState<string | null>(null);

  // ============================================================
  // QUERY — current compare list (user or guest)
  // ============================================================
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["user-compare"],
    queryFn: () => getUserCompare(),
    staleTime: 60 * 1000,
  });

  const compare = data?.data ?? null;

  // Filter items that have a full meal payload (defensive)
  type CompareItem = NonNullable<typeof compare>["compareItems"][number];
  const items = (compare?.compareItems ?? []).filter(
    (item): item is CompareItem & { meal: NonNullable<CompareItem["meal"]> } =>
      Boolean(item?.meal),
  );

  // ============================================================
  // MUTATION — remove one item
  // ============================================================
  const removeMutation = useMutation({
    mutationFn: ({
      compareId,
      mealId,
    }: {
      compareId: string;
      mealId: string;
    }) => deleteUserCompareItem({ compareId, mealId }),
    onMutate: ({ mealId }) => {
      setRemovingMealId(mealId);
      return { toastId: toast.loading("Removing from compare") };
    },
    onSuccess: (_result, _vars, ctx) => {
      toast.success("Removed from compare", { id: ctx?.toastId });
      queryClient.invalidateQueries({ queryKey: ["user-compare"] });
    },
    onError: (error: any, _vars, ctx) => {
      toast.error(error?.message || "Failed to remove", {
        id: ctx?.toastId,
      });
    },
    onSettled: () => setRemovingMealId(null),
  });

  const handleRemove = (mealId: string) => {
    if (!compare?.id) return;
    removeMutation.mutate({ compareId: compare.id, mealId });
  };

  // ============================================================
  // RENDER — state branches
  // ============================================================

  if (isLoading) return <MealCompareSkeleton />;

  if (isError) {
    return (
      <div className="container mx-auto flex flex-col items-center justify-center px-4 py-20 text-center">
        <h2 className="text-2xl font-bold">Failed to load compare list</h2>
        <p className="mt-2 text-muted-foreground">
          Something went wrong. Please try again.
        </p>
        <Button variant="outline" className="mt-6" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  if (!compare || items.length === 0) {
    return (
      <div className="container mx-auto flex flex-col items-center justify-center px-4 py-20 text-center">
        <div className="mb-6 rounded-full bg-muted p-6">
          <GitCompareArrows className="size-12 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-bold">Nothing to compare yet</h2>
        <p className="mt-2 max-w-md text-muted-foreground">
          Add up to 4 meals to compare their prices, ratings, and details side
          by side.
        </p>
        <Button asChild className="mt-6">
          <Link href="/meals">Browse meals</Link>
        </Button>
      </div>
    );
  }

  return (
    <MealCompareTable
      items={items}
      onRemove={handleRemove}
      removingMealId={removingMealId}
    />
  );
};

export default ComparePage;
