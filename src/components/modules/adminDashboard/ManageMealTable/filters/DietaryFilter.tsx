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
import { Leaf } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getAllDietary } from "@/actions/dietary.action";

const ALL_SORT = "__all__";

const DietaryFilter = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedDietary = searchParams.get("dietery") || ALL_SORT;

  const { data: dietaryResponse } = useQuery({
    queryKey: ["dieteries", "filter-options"],
    queryFn: () => getAllDietary("limit=100"),
  });

  const dieteries = dietaryResponse?.data ?? [];

  const handleDietaryChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value && value !== ALL_SORT) {
      params.set("dietery", value);
    } else {
      params.delete("dietery");
    }

    params.delete("page");

    const queryString = params.toString();
    const url = queryString ? `${pathname}?${queryString}` : pathname;

    router.replace(url);
  };

  return (
    <div className="max-w-50">
      <Select value={selectedDietary} onValueChange={handleDietaryChange}>
        <SelectTrigger className="w-full">
          <Leaf className="h-4 w-4 text-muted-foreground" />
          <SelectValue placeholder="Dietary" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_SORT}>Dietaries</SelectItem>
          {dieteries.map((d) => (
            <SelectItem key={d.id} value={d.id}>
              {d.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default DietaryFilter;
