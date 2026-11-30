// src/components/modules/dashboard/ManageDietaryTable/EditDietaryDialog.tsx
"use client";

import { updateDietary } from "@/actions/dietary.action";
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
import { IDietary } from "@/types/dietary.type";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import React from "react";
import { toast } from "sonner";

interface EditDietaryDialogProps {
  dietaryData: IDietary | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const EditDietaryDialog = ({
  dietaryData,
  open,
  onOpenChange,
}: EditDietaryDialogProps) => {
  // ✅ Early return if dietaryData is null
  if (!dietaryData) {
    return null;
  }

  return (
    <EditDietaryForm
      dietaryData={dietaryData}
      open={open}
      onOpenChange={onOpenChange}
    />
  );
};

const EditDietaryForm = ({
  dietaryData,
  open,
  onOpenChange,
}: {
  dietaryData: IDietary;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: async (name: string) =>
      await updateDietary(dietaryData.id, name),
    onSuccess: (res) => {
      // backend returned no id → duplicate name (or other non-throw failure)
      if (!res?.id) {
        toast.error("This dietary name is already available");
        return;
      }

      toast.success("Successfully updated dietary");
      queryClient.invalidateQueries({ queryKey: ["dietaries"] });
      queryClient.invalidateQueries({ queryKey: ["meals"] });
      onOpenChange(false);
    },
    onError: (err) => {
      toast.error(
        (err instanceof Error && err.message) || "Failed to update dietary",
      );
    },
  });

  const handleUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const name = form.dietary.value;

    if (!name.trim()) {
      return toast.error("Give valid dietary name");
    }

    if (name.trim() === dietaryData.name) {
      return toast.error("No changes to update");
    }

    mutate(name.trim());
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Dietary</DialogTitle>
        </DialogHeader>

        {/* Read-only context */}
        <div className="rounded-md border p-3 text-sm space-y-1 bg-muted/40">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Created By</span>
            <span className="font-medium">
              {dietaryData.creator?.name || "N/A"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Created At</span>
            <span className="font-medium">
              {format(new Date(dietaryData.created_at), "PPP")}
            </span>
          </div>
        </div>

        <form onSubmit={handleUpdate}>
          <Field orientation="horizontal">
            <Input
              name="dietary"
              type="text"
              placeholder="dietary name..."
              defaultValue={dietaryData.name}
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

export default EditDietaryDialog;
