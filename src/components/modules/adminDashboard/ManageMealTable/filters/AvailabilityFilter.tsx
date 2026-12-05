"use client";

import React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckCircle2 } from "lucide-react";

const ALL_SORT = "__all__";

const availabilityOptions = [
  { value: "true", label: "Available" },
  { value: "false", label: "Unavailable" },
];

const AvailabilityFilter = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedAvailability = searchParams.get("is_available") || ALL_SORT;

  const handleAvailabilityChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value && value !== ALL_SORT) {
      params.set("is_available", value);
    } else {
      params.delete("is_available");
    }

    // reset pagination when filter changes
    params.delete("page");

    const queryString = params.toString();
    const url = queryString ? `${pathname}?${queryString}` : pathname;

    router.replace(url);
  };

  return (
    <div className="max-w-50">
      <Select
        value={selectedAvailability}
        onValueChange={handleAvailabilityChange}
      >
        <SelectTrigger className="w-full">
          <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          <SelectValue placeholder="Availability" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_SORT}>Availablity</SelectItem>
          {availabilityOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default AvailabilityFilter;
