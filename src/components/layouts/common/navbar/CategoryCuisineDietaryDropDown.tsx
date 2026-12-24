"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { getAllCategory } from "@/actions/category.action";
import { getAllCuisine } from "@/actions/cuisine.action";
import { getAllDietary } from "@/actions/dietary.action";

// ---------- types ----------
type FilterItem = {
  id: string;
  name: string;
};

type FilterListResponse = {
  data: FilterItem[];
};

// ---------- reusable dropdown ----------
function FilterDropdown({
  label,
  queryKey,
  queryFn,
  hrefParam,
}: {
  label: string;
  queryKey: string[];
  queryFn: () => Promise<FilterListResponse>;
  /** Query-param name used when building the filter URL, e.g. "category" */
  hrefParam: string;
}) {
  const { data, isLoading, isError } = useQuery({
    queryKey,
    queryFn,
    staleTime: 10 * 60 * 1000,
  });

  const items = data?.data ?? [];

  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger className="bg-transparent">
            {label}
          </NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-48 p-1">
              {isLoading && (
                <li className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading...
                </li>
              )}

              {isError && (
                <li className="px-3 py-2 text-sm text-destructive">
                  Failed to load {label.toLowerCase()}
                </li>
              )}

              {!isLoading && !isError && items.length === 0 && (
                <li className="px-3 py-2 text-sm text-muted-foreground">
                  No {label.toLowerCase()} yet
                </li>
              )}

              {!isLoading &&
                !isError &&
                items.map((item) => (
                  <li key={item.id}>
                    <NavigationMenuLink asChild>
                      <Link
                        href={`/meals?${hrefParam}=${item.id}`}
                        className="flex-row items-center gap-2 capitalize"
                      >
                        {item.name}
                      </Link>
                    </NavigationMenuLink>
                  </li>
                ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

// ---------- main component ----------
export function CategoryCuisineDietaryDropDown() {
  return (
    <div className="flex items-center">
      <FilterDropdown
        label="Category"
        queryKey={["categories", "nav-dropdown"]}
        // ✅ coalesce the `| undefined` from the server action
        queryFn={async () =>
          (await getAllCategory("?limit=100")) ?? { data: [] }
        }
        hrefParam="category"
      />
      <FilterDropdown
        label="Cuisine"
        queryKey={["cuisines", "nav-dropdown"]}
        queryFn={async () =>
          (await getAllCuisine("?limit=100")) ?? { data: [] }
        }
        hrefParam="cuisine"
      />
      <FilterDropdown
        label="Dietary"
        queryKey={["dieteries", "nav-dropdown"]}
        queryFn={async () =>
          (await getAllDietary("?limit=100")) ?? { data: [] }
        }
        hrefParam="dietary"
      />
    </div>
  );
}
