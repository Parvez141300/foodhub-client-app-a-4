"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Banknote, X } from "lucide-react";

const PriceRangeFilter = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlMin = searchParams.get("minPrice") ?? "";
  const urlMax = searchParams.get("maxPrice") ?? "";

  const [minValue, setMinValue] = useState(urlMin);
  const [maxValue, setMaxValue] = useState(urlMax);

  // URL বাইরে থেকে বদলালে (e.g. clear filters) input sync থাকবে
  useEffect(() => {
    setMinValue(urlMin);
    setMaxValue(urlMax);
  }, [urlMin, urlMax]);

  const applyRange = () => {
    const params = new URLSearchParams(searchParams.toString());

    const min = minValue.trim();
    const max = maxValue.trim();

    if (min !== "" && !Number.isNaN(Number(min))) {
      params.set("minPrice", min);
    } else {
      params.delete("minPrice");
    }

    if (max !== "" && !Number.isNaN(Number(max))) {
      params.set("maxPrice", max);
    } else {
      params.delete("maxPrice");
    }

    params.delete("page");

    const queryString = params.toString();
    const url = queryString ? `${pathname}?${queryString}` : pathname;

    router.replace(url);
  };

  const clearRange = () => {
    setMinValue("");
    setMaxValue("");

    const params = new URLSearchParams(searchParams.toString());
    params.delete("minPrice");
    params.delete("maxPrice");
    params.delete("page");

    const queryString = params.toString();
    const url = queryString ? `${pathname}?${queryString}` : pathname;

    router.replace(url);
  };

  const hasValue = urlMin !== "" || urlMax !== "";

  return (
    <div className="flex items-center gap-2 max-w-80">
      <Banknote className="h-4 w-4 text-muted-foreground shrink-0" />

      <Input
        type="number"
        inputMode="numeric"
        min={0}
        placeholder="Min"
        value={minValue}
        onChange={(e) => setMinValue(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && applyRange()}
        className="h-9 w-20"
      />

      <span className="text-muted-foreground text-sm">–</span>

      <Input
        type="number"
        inputMode="numeric"
        min={0}
        placeholder="Max"
        value={maxValue}
        onChange={(e) => setMaxValue(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && applyRange()}
        className="h-9 w-20"
      />

      <Button type="button" size="sm" onClick={applyRange}>
        Apply
      </Button>

      {hasValue && (
        <Button
          type="button"
          size="icon"
          variant="ghost"
          onClick={clearRange}
          aria-label="Clear price range"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
};

export default PriceRangeFilter;
