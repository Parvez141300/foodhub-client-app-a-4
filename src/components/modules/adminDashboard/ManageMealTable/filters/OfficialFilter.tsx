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
import { BadgeCheck } from "lucide-react";

const ALL_SORT = "__all__";

const officialOptions = [
  { value: "true", label: "Official" },
  { value: "false", label: "Non-Official" },
];

const OfficialFilter = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedOfficial = searchParams.get("is_official") || ALL_SORT;

  const handleOfficialChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value && value !== ALL_SORT) {
      params.set("is_official", value);
    } else {
      params.delete("is_official");
    }

    params.delete("page");

    const queryString = params.toString();
    const url = queryString ? `${pathname}?${queryString}` : pathname;

    router.replace(url);
  };

  return (
    <div className="max-w-50">
      <Select value={selectedOfficial} onValueChange={handleOfficialChange}>
        <SelectTrigger className="w-full">
          <BadgeCheck className="h-4 w-4 text-muted-foreground" />
          <SelectValue placeholder="Official" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_SORT}>Officality</SelectItem>
          {officialOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default OfficialFilter;
