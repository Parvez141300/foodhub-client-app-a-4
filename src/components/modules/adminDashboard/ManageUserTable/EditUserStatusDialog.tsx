"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import React, { useState } from "react";
import { ShieldAlertIcon } from "lucide-react";
import { IUser } from "@/types/auth";
import { userServices } from "@/services/user.service";
import { updateUserStatus } from "@/actions/user.action";

interface IEditUserStatusDialogProps {
  userData: IUser | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const EditUserStatusDialog = ({
  userData,
  open,
  onOpenChange,
}: IEditUserStatusDialogProps) => {
  if (!userData) return null;

  return (
    <EditUserStatusForm
      key={userData.id}
      userData={userData}
      open={open}
      onOpenChange={onOpenChange}
    />
  );
};

const EditUserStatusForm = ({
  userData,
  open,
  onOpenChange,
}: {
  userData: IUser;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState(userData.is_active ?? "ACTIVE");

  const isAdmin = userData.role === "ADMIN";
  const hasChanged = status !== userData.is_active;

  const { mutate, isPending } = useMutation({
    mutationFn: async (newStatus: string) =>
      await updateUserStatus(userData.id, newStatus),
    onSuccess: () => {
      toast.success("User status updated successfully");
      queryClient.invalidateQueries({ queryKey: ["users"] });
      onOpenChange(false);
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to update user status");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAdmin || !hasChanged) return;
    mutate(status);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Update User Status</DialogTitle>
        </DialogHeader>

        {/* Read-only context */}
        <div className="rounded-md border p-3 text-sm space-y-2 bg-muted/40">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Name</span>
            <span className="font-medium">{userData.name}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Email</span>
            <span className="font-medium break-all text-right max-w-[65%]">
              {userData.email}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Role</span>
            <Badge variant="outline">{userData.role || "N/A"}</Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Current Status</span>
            <Badge
              variant={
                userData.is_active === "ACTIVE" ? "default" : "destructive"
              }
            >
              {userData.is_active || "Unknown"}
            </Badge>
          </div>
        </div>

        {/* Admin warning */}
        {isAdmin && (
          <div className="rounded-md border border-yellow-200 bg-yellow-50 p-3 flex items-start gap-2 text-sm text-yellow-800">
            <ShieldAlertIcon className="h-4 w-4 mt-0.5 shrink-0" />
            <p>
              Admin account status cannot be changed. This is a security
              measure.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="status">New Status *</Label>
            <Select
              value={status}
              onValueChange={setStatus}
              disabled={isAdmin || isPending}
            >
              <SelectTrigger id="status" className="w-full">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="INACTIVE">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={isPending}>
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={isAdmin || isPending || !hasChanged}
            >
              {isPending ? "Updating..." : "Update Status"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditUserStatusDialog;
