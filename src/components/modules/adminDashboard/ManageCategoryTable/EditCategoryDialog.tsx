// src/components/modules/dashboard/ManageCategoriesTable/EditCategoryDialog.tsx
"use client";

import { updateCategory } from "@/actions/category.action";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ICategory } from "@/types/category.type";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import React from "react";
import { toast } from "sonner";

interface EditCategoryDialogProps {
  categoryData: ICategory | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const EditCategoryDialog = ({
  categoryData,
  open,
  onOpenChange,
}: EditCategoryDialogProps) => {
  // ✅ Early return if categoryData is null
  if (!categoryData) {
    return null;
  }

  return (
    <EditCategoryForm
      categoryData={categoryData}
      open={open}
      onOpenChange={onOpenChange}
    />
  );
};

const EditCategoryForm = ({
  categoryData,
  open,
  onOpenChange,
}: {
  categoryData: ICategory;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: async (payload: {name: string}) =>
      await updateCategory(categoryData.id, payload.name),
    onSuccess: (res) => {
      // backend returned no id → duplicate name (or other non-throw failure)
      if (!res?.id) {
        toast.error("This category name is already available");
        return;
      }

      toast.success("Successfully updated category");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["meals"] });
      onOpenChange(false);
    },
    onError: (err) => {
      toast.error(
        (err instanceof Error && err.message) || "Failed to update category",
      );
    },
  });

  const handleUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const name = form.category.value;

    if (!name.trim()) {
      return toast.error("Give valid category name");
    }

    if (name.trim() === categoryData.name) {
      return toast.error("No changes to update");
    }

    mutate({ name: name.trim() });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Category</DialogTitle>
        </DialogHeader>

        {/* Read-only context */}
        <div className="rounded-md border p-3 text-sm space-y-1 bg-muted/40">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Created By</span>
            <span className="font-medium">
              {categoryData.creator?.name || "N/A"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Created At</span>
            <span className="font-medium">
              {format(new Date(categoryData.created_at), "PPP")}
            </span>
          </div>
        </div>

        <form onSubmit={handleUpdate}>
          <Field orientation="horizontal">
            <Input
              name="category"
              type="search"
              placeholder="category name..."
              defaultValue={categoryData.name}
              required
              disabled={isPending}
            />
            <Button type="submit" disabled={isPending}>
              {isPending ? "Updating..." : "Update"}
            </Button>
          </Field>
        </form>

        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline" disabled={isPending}>
              Cancel
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditCategoryDialog;
