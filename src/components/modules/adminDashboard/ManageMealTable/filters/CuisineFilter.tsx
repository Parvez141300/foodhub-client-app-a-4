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
import { Utensils } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getAllCuisine } from "@/actions/cuisine.action";

const ALL_SORT = "__all__";

const CuisineFilter = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedCuisine = searchParams.get("cuisine") || ALL_SORT;

  const { data: cuisineResponse } = useQuery({
    queryKey: ["cuisines", "filter-options"],
    queryFn: () => getAllCuisine("?limit=100"),
  });

  const cuisines = cuisineResponse?.data ?? [];

  const handleCuisineChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value && value !== ALL_SORT) {
      params.set("cuisine", value);
    } else {
      params.delete("cuisine");
    }

    params.delete("page");

    const queryString = params.toString();
    const url = queryString ? `${pathname}?${queryString}` : pathname;

    router.replace(url);
  };

  return (
    <div className="max-w-50">
      <Select value={selectedCuisine} onValueChange={handleCuisineChange}>
        <SelectTrigger className="w-full">
          <Utensils className="h-4 w-4 text-muted-foreground" />
          <SelectValue placeholder="Cuisine" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_SORT}>All Cuisines</SelectItem>
          {cuisines.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              {c.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default CuisineFilter;
