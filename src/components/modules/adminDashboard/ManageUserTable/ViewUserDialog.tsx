"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  CalendarIcon,
  UserIcon,
  MailIcon,
  PhoneIcon,
  MapPinIcon,
  ShieldCheckIcon,
  ShieldAlertIcon,
  BikeIcon,
  WifiIcon,
  WifiOffIcon,
  StarIcon,
  PackageIcon,
} from "lucide-react";
import { IUser } from "@/types/auth";

interface IViewUserDialogProps {
  userData: IUser | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ViewUserDialog = ({
  userData,
  open,
  onOpenChange,
}: IViewUserDialogProps) => {
  if (!userData) return null;

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  const formatStatus = (status: string | null | undefined) =>
    status
      ? status
          .replace(/_/g, " ")
          .toLowerCase()
          .replace(/\b\w/g, (l) => l.toUpperCase())
      : "Unknown";

  const formatDate = (date: string | Date | null | undefined) =>
    date
      ? new Date(date).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "N/A";

  const isActive = userData.is_active === "ACTIVE";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-138 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>User Details</DialogTitle>
        </DialogHeader>

        <div className="py-4">
          {/* Profile Header */}
          <div className="flex items-start gap-4 mb-6">
            <Avatar className="h-16 w-16" key={userData.id}>
              <AvatarImage
                src={userData.image || undefined}
                alt={userData.name}
              />
              <AvatarFallback className="text-lg">
                {getInitials(userData.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h3 className="text-xl font-semibold">{userData.name}</h3>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                {userData.role && (
                  <Badge variant="outline" className="text-xs">
                    {userData.role}
                  </Badge>
                )}
                <Badge
                  variant={isActive ? "default" : "destructive"}
                  className="text-xs"
                >
                  {formatStatus(userData.is_active)}
                </Badge>
                {userData.emailVerified ? (
                  <Badge variant="default" className="text-xs bg-green-500">
                    <ShieldCheckIcon className="h-3 w-3 mr-1" />
                    Verified
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-xs">
                    <ShieldAlertIcon className="h-3 w-3 mr-1" />
                    Unverified
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-1 break-all">
                {userData.email}
              </p>
            </div>
          </div>

          {/* Account Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* User ID */}
            <div className="space-y-1 col-span-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <UserIcon className="h-4 w-4" />
                <span>User ID</span>
              </div>
              <p className="text-sm font-medium font-mono break-all">
                {userData.id}
              </p>
            </div>

            {/* Email */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MailIcon className="h-4 w-4" />
                <span>Email</span>
              </div>
              <p className="text-sm font-medium break-all">{userData.email}</p>
            </div>

            {/* Phone */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <PhoneIcon className="h-4 w-4" />
                <span>Phone</span>
              </div>
              <p className="text-sm font-medium">
                {userData.profile?.phone || userData.phone || "N/A"}
              </p>
            </div>

            {/* Role */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <ShieldCheckIcon className="h-4 w-4" />
                <span>Role</span>
              </div>
              <p className="text-sm font-medium">{userData.role || "N/A"}</p>
            </div>

            {/* Account Status */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <UserIcon className="h-4 w-4" />
                <span>Account Status</span>
              </div>
              <Badge
                variant={isActive ? "default" : "destructive"}
                className="text-xs w-fit"
              >
                {formatStatus(userData.is_active)}
              </Badge>
            </div>

            {/* Created At */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CalendarIcon className="h-4 w-4" />
                <span>Created At</span>
              </div>
              <p className="text-sm font-medium">
                {formatDate(userData.createdAt)}
              </p>
            </div>

            {/* Updated At */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CalendarIcon className="h-4 w-4" />
                <span>Updated At</span>
              </div>
              <p className="text-sm font-medium">
                {formatDate(userData.updatedAt)}
              </p>
            </div>
          </div>

          {/* Profile / Address Section */}
          {userData.profile && (
            <div className="mt-4 pt-4 border-t">
              <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <MapPinIcon className="h-4 w-4" />
                Address & Profile
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">
                    Division
                  </span>
                  <p className="text-sm font-medium">
                    {userData.profile.division || "N/A"}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">
                    District
                  </span>
                  <p className="text-sm font-medium">
                    {userData.profile.district || "N/A"}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">Thana</span>
                  <p className="text-sm font-medium">
                    {userData.profile.thana || "N/A"}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">Area</span>
                  <p className="text-sm font-medium">
                    {userData.profile.area || "N/A"}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">Street</span>
                  <p className="text-sm font-medium">
                    {userData.profile.street || "N/A"}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">
                    Postal Code
                  </span>
                  <p className="text-sm font-medium">
                    {userData.profile.postal_code || "N/A"}
                  </p>
                </div>

                <div className="space-y-1 col-span-2">
                  <span className="text-sm text-muted-foreground">
                    Full Address
                  </span>
                  <p className="text-sm font-medium text-muted-foreground">
                    {[
                      userData.profile.street,
                      userData.profile.area,
                      userData.profile.thana,
                      userData.profile.district,
                      userData.profile.division,
                      userData.profile.postal_code,
                    ]
                      .filter(Boolean)
                      .join(", ") || "N/A"}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Rider Section */}
          {userData.rider && (
            <div className="mt-4 pt-4 border-t">
              <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <BikeIcon className="h-4 w-4" />
                Rider Information
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    {userData.rider.is_online ? (
                      <WifiIcon className="h-4 w-4 text-green-500" />
                    ) : (
                      <WifiOffIcon className="h-4 w-4" />
                    )}
                    <span>Online Status</span>
                  </div>
                  <Badge
                    variant={userData.rider.is_online ? "default" : "secondary"}
                    className="text-xs w-fit"
                  >
                    {userData.rider.is_online ? "Online" : "Offline"}
                  </Badge>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <UserIcon className="h-4 w-4" />
                    <span>Rider Active</span>
                  </div>
                  <Badge
                    variant={
                      userData.rider.is_active ? "default" : "destructive"
                    }
                    className="text-xs w-fit"
                  >
                    {userData.rider.is_active ? "Active" : "Inactive"}
                  </Badge>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <PackageIcon className="h-4 w-4" />
                    <span>Current Load</span>
                  </div>
                  <p className="text-sm font-medium">
                    {userData.rider.current_load} / {userData.rider.max_load}
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <StarIcon className="h-4 w-4 text-yellow-500" />
                    <span>Rating</span>
                  </div>
                  <p className="text-sm font-medium">
                    {userData.rider.rating.toFixed(1)} / 5.0
                  </p>
                </div>

                <div className="space-y-1 col-span-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <PackageIcon className="h-4 w-4" />
                    <span>Total Delivered</span>
                  </div>
                  <p className="text-sm font-medium">
                    {userData.rider.total_delivered} deliveries
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ViewUserDialog;
