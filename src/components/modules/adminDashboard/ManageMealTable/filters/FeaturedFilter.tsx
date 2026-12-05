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
import { Star } from "lucide-react";

const ALL_SORT = "__all__";

const featuredOptions = [
  { value: "true", label: "Featured" },
  { value: "false", label: "Not Featured" },
];

const FeaturedFilter = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedFeatured = searchParams.get("is_featured") || ALL_SORT;

  const handleFeaturedChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value && value !== ALL_SORT) {
      params.set("is_featured", value);
    } else {
      params.delete("is_featured");
    }

    params.delete("page");

    const queryString = params.toString();
    const url = queryString ? `${pathname}?${queryString}` : pathname;

    router.replace(url);
  };

  return (
    <div className="max-w-50">
      <Select value={selectedFeatured} onValueChange={handleFeaturedChange}>
        <SelectTrigger className="w-full">
          <Star className="h-4 w-4 text-muted-foreground" />
          <SelectValue placeholder="Featured" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_SORT}>Is Featured</SelectItem>
          {featuredOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default FeaturedFilter;
