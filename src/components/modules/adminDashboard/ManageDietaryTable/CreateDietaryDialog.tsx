// src/components/modules/dashboard/ManageDietaryTable/CreateDietaryDialog.tsx
"use client";

import { createDietary } from "@/actions/dietary.action";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import React, { useRef, useState } from "react";
import { toast } from "sonner";

const CreateDietaryDialog = () => {
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: async (name: string) => await createDietary(name),
    onSuccess: (res) => {
      // backend returned no id → duplicate name (or other non-throw failure)
      if (!res?.id) {
        toast.error("This dietary is already available");
        return;
      }

      toast.success("Successfully created dietary");
      queryClient.invalidateQueries({ queryKey: ["dietaries"] });
      queryClient.invalidateQueries({ queryKey: ["meals"] });
      formRef.current?.reset();
      setOpen(false);
    },
    onError: (err) => {
      toast.error(
        (err instanceof Error && err.message) || "Failed to create dietary",
      );
    },
  });

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = e.currentTarget.dietary.value;

    if (!name.trim()) {
      return toast.error("Give valid dietary name");
    }

    mutate(name.trim());
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) formRef.current?.reset();
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" />
          Create Dietary
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Dietary</DialogTitle>
        </DialogHeader>

        <form ref={formRef} onSubmit={handleCreate}>
          <Field orientation="horizontal">
            <Input
              name="dietary"
              type="text"
              placeholder="dietary name..."
              required
              disabled={isPending}
            />
            <Button type="submit" disabled={isPending}>
              {isPending ? "Creating..." : "Create"}
            </Button>
          </Field>
        </form>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => {
              formRef.current?.reset();
              setOpen(false);
            }}
          >
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateDietaryDialog;
