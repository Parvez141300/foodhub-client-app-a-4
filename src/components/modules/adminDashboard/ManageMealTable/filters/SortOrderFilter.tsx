// src/components/modules/dashboard/filters/SortOrderFilter.tsx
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
import { ArrowUpDown } from "lucide-react";

const ALL_SORT = "__all__";

const sortOrderOptions = [
  { value: "asc", label: "Ascending (A → Z)" },
  { value: "desc", label: "Descending (Z → A)" },
];

const SortOrderFilter = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // URL is the single source of truth
  const selectedSortOrder = searchParams.get("sort_order") || ALL_SORT;

  const handleSortOrderChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value && value !== ALL_SORT) {
      params.set("sort_order", value);
    } else {
      params.delete("sort_order");
    }

    const queryString = params.toString();
    const url = queryString ? `${pathname}?${queryString}` : pathname;

    // replace (not push) so Back doesn't walk through every filter change
    router.replace(url);
  };

  return (
    <div className="max-w-50">
      <Select value={selectedSortOrder} onValueChange={handleSortOrderChange}>
        <SelectTrigger className="w-full">
          <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
          <SelectValue placeholder="Sort order" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_SORT}>Default</SelectItem>
          {sortOrderOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default SortOrderFilter;
