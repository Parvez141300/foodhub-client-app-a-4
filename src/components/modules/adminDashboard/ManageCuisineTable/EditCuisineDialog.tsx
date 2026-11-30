// src/components/modules/dashboard/ManageCuisinesTable/EditCuisineDialog.tsx
"use client";

import { updateCuisine } from "@/actions/cuisine.action";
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
import { ICuisine } from "@/types/cuisine.type";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import React from "react";
import { toast } from "sonner";

interface EditCuisineDialogProps {
  cuisineData: ICuisine | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const EditCuisineDialog = ({
  cuisineData,
  open,
  onOpenChange,
}: EditCuisineDialogProps) => {
  // ✅ Early return if cuisineData is null
  if (!cuisineData) {
    return null;
  }

  return (
    <EditCuisineForm
      cuisineData={cuisineData}
      open={open}
      onOpenChange={onOpenChange}
    />
  );
};

const EditCuisineForm = ({
  cuisineData,
  open,
  onOpenChange,
}: {
  cuisineData: ICuisine;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: async (name: string) =>
      await updateCuisine(cuisineData.id, name),
    onSuccess: (res) => {
      // backend returned no id → duplicate name (or other non-throw failure)
      if (!res?.id) {
        toast.error("This cuisine name is already available");
        return;
      }

      toast.success("Successfully updated cuisine");
      queryClient.invalidateQueries({ queryKey: ["cuisines"] });
      queryClient.invalidateQueries({ queryKey: ["meals"] });
      onOpenChange(false);
    },
    onError: (err) => {
      toast.error(
        (err instanceof Error && err.message) || "Failed to update cuisine",
      );
    },
  });

  const handleUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const name = form.cuisine.value;

    if (!name.trim()) {
      return toast.error("Give valid cuisine name");
    }

    if (name.trim() === cuisineData.name) {
      return toast.error("No changes to update");
    }

    mutate(name.trim());
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Cuisine</DialogTitle>
        </DialogHeader>

        {/* Read-only context */}
        <div className="rounded-md border p-3 text-sm space-y-1 bg-muted/40">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Created By</span>
            <span className="font-medium">
              {cuisineData.creator?.name || "N/A"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Created At</span>
            <span className="font-medium">
              {format(new Date(cuisineData.created_at), "PPP")}
            </span>
          </div>
        </div>

        <form onSubmit={handleUpdate}>
          <Field orientation="horizontal">
            <Input
              name="cuisine"
              type="text"
              placeholder="cuisine name..."
              defaultValue={cuisineData.name}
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

export default EditCuisineDialog;
