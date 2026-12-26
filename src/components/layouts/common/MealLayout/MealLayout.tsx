"use client";
import { getAllOrQueryMeal } from "@/actions/meal.action";
import NoCuisineFound from "@/components/modules/dashboard/ManageCuisine/NoCuisineFound";
import NoCategoryFound from "@/components/modules/dashboard/MangeCategory/NoCategoryFound";
import NoDietaryFound from "@/components/modules/dashboard/MangeDietary/NoDietaryFound";
import { MealCard1 } from "@/components/modules/home/MealCard1";
import NoMealsFound from "@/components/modules/home/NoMealsFound";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { FilterIcon, FunnelX } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import MealLayoutPageSkeleton from "./MealLayoutPageSkeleton";

// ---------- types ----------
type MealCardType = {
  id: string;
  title: string;
  stock: number;
  price: number;
  image_url: string;
  is_available: boolean;
};

type CategoryType = { id: string; name: string };
type CuisineType = { id: string; name: string };
type DietaryType = { id: string; name: string };

type PaginationState = {
  currentPage: number;
  limit: number;
  totalItems: number;
  totalPages: number;
};

const DEFAULT_PAGINATION: PaginationState = {
  currentPage: 1,
  limit: 12,
  totalItems: 0,
  totalPages: 1,
};

// ---------- combined sort options ----------
const SORT_OPTIONS = [
  {
    value: "title_asc",
    label: "A-Z (Title)",
    sortBy: "title",
    sortOrder: "asc",
  },
  {
    value: "title_desc",
    label: "Z-A (Title)",
    sortBy: "title",
    sortOrder: "desc",
  },
  {
    value: "price_desc",
    label: "High Price",
    sortBy: "price",
    sortOrder: "desc",
  },
  { value: "price_asc", label: "Low Price", sortBy: "price", sortOrder: "asc" },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]["value"];

// ---------- pagination page-number builder ----------
function getPageNumbers(
  current: number,
  total: number,
): (number | "ellipsis")[] {
  const pages: (number | "ellipsis")[] = [];

  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i);
    return pages;
  }

  pages.push(1);
  if (current > 3) pages.push("ellipsis");

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) pages.push(i);

  if (current < total - 2) pages.push("ellipsis");
  pages.push(total);

  return pages;
}

const MealLayout = ({
  meals: initialMeals,
  categories,
  cuisines,
  dietaries,
}: {
  meals: MealCardType[];
  categories: CategoryType[];
  cuisines: CuisineType[];
  dietaries: DietaryType[];
}) => {
  const [meals, setMeals] = useState(initialMeals || []);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string[]>([]);
  const [selectedCuisine, setSelectedCuisine] = useState<string[]>([]);
  const [selectedDietary, setSelectedDietary] = useState<string[]>([]);
  const [sortValue, setSortValue] = useState<SortValue | "">("");
  const [limit, setLimit] = useState("");
  const [value, setValue] = useState([0, 800]);
  const [pagination, setPagination] =
    useState<PaginationState>(DEFAULT_PAGINATION);

  const searchParams = useSearchParams();

  const searched = searchParams.get("s");
  const category = searchParams.get("category");
  const cuisine = searchParams.get("cuisine");
  const dietery = searchParams.get("dietery");
  const sort_by = searchParams.get("sort_by");
  const sort_order = searchParams.get("sort_order");
  const itemLimit = searchParams.get("limit");
  const pageParam = searchParams.get("page");
  const minimumPrice = searchParams.get("minPrice");
  const maximumPrice = searchParams.get("maxPrice");

  const router = useRouter();

  // ------------------------------------------------------------
  // Sync state from URL on first mount
  // ------------------------------------------------------------
  useEffect(() => {
    if (category) setSelectedCategory(category.split(","));
    if (cuisine) setSelectedCuisine(cuisine.split(","));
    if (dietery) setSelectedDietary(dietery.split(","));

    if (sort_by && sort_order) {
      const match = SORT_OPTIONS.find(
        (o) => o.sortBy === sort_by && o.sortOrder === sort_order,
      );
      if (match) setSortValue(match.value);
    }

    if (itemLimit) setLimit(itemLimit);
    if (minimumPrice && maximumPrice)
      setValue([Number(minimumPrice), Number(maximumPrice)]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ------------------------------------------------------------
  // Fetch meals whenever URL params change
  // ------------------------------------------------------------
  useEffect(() => {
    const fetchMeals = async () => {
      setLoading(true);
      try {
        const queryObj: Record<string, string> = {
          search: "",
          category: "",
          cuisine: "",
          dietery: "",
          sort_by: "",
          sort_order: "",
          limit: "",
          page: "",
          minPrice: "",
          maxPrice: "",
        };

        if (searched) queryObj.search = searched;
        if (category) queryObj.category = category;
        if (cuisine) queryObj.cuisine = cuisine;
        if (dietery) queryObj.dietery = dietery;
        if (sort_by) queryObj.sort_by = sort_by;
        if (sort_order) queryObj.sort_order = sort_order;
        if (itemLimit) queryObj.limit = itemLimit;
        if (pageParam) queryObj.page = pageParam;
        if (minimumPrice) queryObj.minPrice = minimumPrice;
        if (maximumPrice) queryObj.maxPrice = maximumPrice;

        const result = await getAllOrQueryMeal(queryObj);

        if (result?.data) {
          setMeals(result.data);

          if (result.pagination) {
            const p = result.pagination as {
              currentPage?: number;
              page?: number;
              limit?: number;
              totalItems?: number;
              total?: number;
              totalPages?: number;
            };

            const limitVal = p.limit ?? DEFAULT_PAGINATION.limit;
            const totalItems = p.totalItems ?? p.total ?? result.data.length;
            const totalPages =
              p.totalPages ?? Math.max(1, Math.ceil(totalItems / limitVal));
            const currentPage = p.currentPage ?? p.page ?? 1;

            setPagination({
              currentPage,
              limit: limitVal,
              totalItems,
              totalPages,
            });
          } else {
            setPagination({
              ...DEFAULT_PAGINATION,
              totalItems: result.data.length,
              totalPages: 1,
            });
          }
        } else {
          setMeals([]);
          setPagination(DEFAULT_PAGINATION);
        }
      } catch (error) {
        setMeals([]);
        setPagination(DEFAULT_PAGINATION);
      } finally {
        setLoading(false);
      }
    };

    fetchMeals();
  }, [
    searched,
    category,
    cuisine,
    dietery,
    sort_by,
    sort_order,
    itemLimit,
    pageParam,
    minimumPrice,
    maximumPrice,
  ]);

  // ------------------------------------------------------------
  // Handlers
  // ------------------------------------------------------------
  const handleCategoryChange = (categoryId: string, checked: boolean) => {
    if (checked) {
      setSelectedCategory([...selectedCategory, categoryId]);
    } else {
      setSelectedCategory(selectedCategory.filter((id) => id !== categoryId));
    }
  };

  const handleCuisineChange = (cuisineId: string, checked: boolean) => {
    if (checked) {
      setSelectedCuisine([...selectedCuisine, cuisineId]);
    } else {
      setSelectedCuisine(selectedCuisine.filter((id) => id !== cuisineId));
    }
  };

  const handleDietaryChange = (dietaryId: string, checked: boolean) => {
    if (checked) {
      setSelectedDietary([...selectedDietary, dietaryId]);
    } else {
      setSelectedDietary(selectedDietary.filter((id) => id !== dietaryId));
    }
  };

  // sort dropdown → immediate URL update
  const handleSortChange = (v: SortValue) => {
    const opt = SORT_OPTIONS.find((o) => o.value === v);
    if (!opt) return;
    setSortValue(v);
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort_by", opt.sortBy);
    params.set("sort_order", opt.sortOrder);
    params.set("page", "1");
    router.push(`/meals?${params.toString()}`);
  };

  // limit dropdown → immediate URL update
  const handleLimitChange = (v: string) => {
    setLimit(v);
    const params = new URLSearchParams(searchParams.toString());
    params.set("limit", v);
    params.set("page", "1");
    router.push(`/meals?${params.toString()}`);
  };

  const handleApplyFilters = () => {
    const params = new URLSearchParams();

    if (searched) params.set("s", searched);
    if (selectedCategory.length > 0)
      params.set("category", selectedCategory.join(","));
    if (selectedCuisine.length > 0)
      params.set("cuisine", selectedCuisine.join(","));
    if (selectedDietary.length > 0)
      params.set("dietery", selectedDietary.join(","));

    if (sortValue) {
      const opt = SORT_OPTIONS.find((o) => o.value === sortValue);
      if (opt) {
        params.set("sort_by", opt.sortBy);
        params.set("sort_order", opt.sortOrder);
      }
    } else {
      params.set("sort_by", "title");
      params.set("sort_order", "asc");
    }

    params.set("limit", limit || "9");
    params.set("page", "1");

    params.set("minPrice", String(value[0] ?? 0));
    params.set("maxPrice", String(value[1] ?? 800));

    router.push(`/meals?${params.toString()}`);
  };

  const handleResetFilters = () => {
    setSelectedCategory([]);
    setSelectedCuisine([]);
    setSelectedDietary([]);
    setSortValue("");
    setLimit("");
    setValue([0, 800]);

    const params = new URLSearchParams();
    if (searched) params.set("s", searched);
    router.push(`/meals?${params.toString()}`);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(newPage));
    router.push(`/meals?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ------------------------------------------------------------
  // Render
  // ------------------------------------------------------------
  return (
    // ✅ md:items-start → children align to top and grow to their own height
    //    (required so the aside is shorter than main → sticky has room to work)
    <div className="flex gap-5 md:items-start min-h-screen">
      {/* ---------- desktop filter (left) — STICKY ---------- */}
      <aside
        className="
          hidden basis-1/4 md:flex md:flex-col gap-5
          md:sticky md:top-20
          md:max-h-[calc(100vh-6rem)] md:overflow-y-auto md:overscroll-contain md:pr-2
        "
      >
        {/* categories */}
        <FieldSet className="gap-3">
          <h3 className="text-xl font-bold">Food Categories:</h3>
          <FieldGroup className="gap-3">
            {categories.length > 0 ? (
              categories.map((category) => (
                <Field key={category.id} orientation="horizontal">
                  <Checkbox
                    id={category.id}
                    name={category.id}
                    checked={selectedCategory.includes(category.id)}
                    onCheckedChange={(checked) =>
                      handleCategoryChange(category.id, checked as boolean)
                    }
                  />
                  <FieldLabel htmlFor={category.id} className="font-normal">
                    {category.name}
                  </FieldLabel>
                </Field>
              ))
            ) : (
              <NoCategoryFound />
            )}
          </FieldGroup>
        </FieldSet>
        <Separator />

        {/* cuisines */}
        <FieldSet className="gap-3">
          <h3 className="text-xl font-bold">Food Cuisines:</h3>
          <FieldGroup className="gap-3">
            {cuisines.length > 0 ? (
              cuisines.map((cuisine) => (
                <Field key={cuisine.id} orientation="horizontal">
                  <Checkbox
                    id={cuisine.id}
                    name={cuisine.id}
                    checked={selectedCuisine.includes(cuisine.id)}
                    onCheckedChange={(checked) =>
                      handleCuisineChange(cuisine.id, checked as boolean)
                    }
                  />
                  <FieldLabel htmlFor={cuisine.id} className="font-normal">
                    {cuisine.name}
                  </FieldLabel>
                </Field>
              ))
            ) : (
              <NoCuisineFound />
            )}
          </FieldGroup>
        </FieldSet>
        <Separator />

        {/* dietaries */}
        <FieldSet className="gap-3">
          <h3 className="text-xl font-bold">Food Dietaries:</h3>
          <FieldGroup className="gap-3">
            {dietaries.length > 0 ? (
              dietaries.map((dietary) => (
                <Field key={dietary.id} orientation="horizontal">
                  <Checkbox
                    id={dietary.id}
                    name={dietary.id}
                    checked={selectedDietary.includes(dietary.id)}
                    onCheckedChange={(checked) =>
                      handleDietaryChange(dietary.id, checked as boolean)
                    }
                  />
                  <FieldLabel htmlFor={dietary.id} className="font-normal">
                    {dietary.name}
                  </FieldLabel>
                </Field>
              ))
            ) : (
              <NoDietaryFound />
            )}
          </FieldGroup>
        </FieldSet>
        <Separator />

        {/* price range */}
        <div className="flex w-full max-w-md flex-col gap-2">
          <Label htmlFor="slider">Price Range</Label>
          <Slider
            id="slider"
            max={10000}
            min={0}
            onValueChange={setValue}
            value={value}
          />
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>{value[0]}tk</span>
            <span>{value[1]}tk</span>
          </div>
        </div>
        <Separator />

        {/* apply / reset */}
        <div className="flex items-center gap-2">
          <Button type="reset" onClick={handleResetFilters}>
            <FunnelX /> Reset
          </Button>
          <Button type="submit" onClick={handleApplyFilters}>
            <FilterIcon /> Apply Filters
          </Button>
        </div>
      </aside>

      {/* ---------- main content ---------- */}
      <main className="basis-full md:basis-3/4">
        {loading ? (
          <MealLayoutPageSkeleton />
        ) : (
          <>
            <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
              {/* mobile filter */}
              <div className="flex flex-col md:hidden">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="capitalize">
                      <FilterIcon />
                    </Button>
                  </SheetTrigger>
                  <SheetContent className="data-[side=bottom]:max-h-[50vh] data-[side=top]:max-h-[50vh]">
                    <div className="no-scrollbar overflow-y-auto px-4 my-6 space-y-5">
                      <FieldSet className="gap-3">
                        <h3 className="text-xl font-bold">Food Categories:</h3>
                        <FieldGroup className="gap-3">
                          {categories.length > 0 ? (
                            categories.map((category) => (
                              <Field key={category.id} orientation="horizontal">
                                <Checkbox
                                  id={category.id}
                                  name={category.id}
                                  checked={selectedCategory.includes(
                                    category.id,
                                  )}
                                  onCheckedChange={(checked) =>
                                    handleCategoryChange(
                                      category.id,
                                      checked as boolean,
                                    )
                                  }
                                />
                                <FieldLabel
                                  htmlFor={category.id}
                                  className="font-normal"
                                >
                                  {category.name}
                                </FieldLabel>
                              </Field>
                            ))
                          ) : (
                            <NoCategoryFound />
                          )}
                        </FieldGroup>
                      </FieldSet>
                      <Separator />

                      <FieldSet className="gap-3">
                        <h3 className="text-xl font-bold">Food Cuisines:</h3>
                        <FieldGroup className="gap-3">
                          {cuisines.length > 0 ? (
                            cuisines.map((cuisine) => (
                              <Field key={cuisine.id} orientation="horizontal">
                                <Checkbox
                                  id={cuisine.id}
                                  name={cuisine.id}
                                  checked={selectedCuisine.includes(cuisine.id)}
                                  onCheckedChange={(checked) =>
                                    handleCuisineChange(
                                      cuisine.id,
                                      checked as boolean,
                                    )
                                  }
                                />
                                <FieldLabel
                                  htmlFor={cuisine.id}
                                  className="font-normal"
                                >
                                  {cuisine.name}
                                </FieldLabel>
                              </Field>
                            ))
                          ) : (
                            <NoCuisineFound />
                          )}
                        </FieldGroup>
                      </FieldSet>
                      <Separator />

                      <FieldSet className="gap-3">
                        <h3 className="text-xl font-bold">Food Dietaries:</h3>
                        <FieldGroup className="gap-3">
                          {dietaries.length > 0 ? (
                            dietaries.map((dietary) => (
                              <Field key={dietary.id} orientation="horizontal">
                                <Checkbox
                                  id={dietary.id}
                                  name={dietary.id}
                                  checked={selectedDietary.includes(dietary.id)}
                                  onCheckedChange={(checked) =>
                                    handleDietaryChange(
                                      dietary.id,
                                      checked as boolean,
                                    )
                                  }
                                />
                                <FieldLabel
                                  htmlFor={dietary.id}
                                  className="font-normal"
                                >
                                  {dietary.name}
                                </FieldLabel>
                              </Field>
                            ))
                          ) : (
                            <NoDietaryFound />
                          )}
                        </FieldGroup>
                      </FieldSet>
                      <Separator />

                      <div className="flex w-full max-w-md flex-col gap-2">
                        <Label htmlFor="mobile-slider">Price Range</Label>
                        <Slider
                          id="mobile-slider"
                          max={10000}
                          min={0}
                          onValueChange={setValue}
                          value={value}
                        />
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <span>{value[0]}tk</span>
                          <span>{value[1]}tk</span>
                        </div>
                      </div>
                      <Separator />

                      <div className="flex items-center gap-2">
                        <Button type="reset" onClick={handleResetFilters}>
                          <FunnelX /> Reset
                        </Button>
                        <Button type="submit" onClick={handleApplyFilters}>
                          <FilterIcon /> Apply Filters
                        </Button>
                      </div>
                    </div>
                  </SheetContent>
                </Sheet>
              </div>

              <div className="flex items-center gap-2 ml-auto">
                {/* sort dropdown */}
                <Select
                  value={sortValue}
                  onValueChange={(v) => handleSortChange(v as SortValue)}
                >
                  <SelectTrigger className="w-full max-w-48">
                    <SelectValue placeholder="Sort By" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Sort By</SelectLabel>
                      {SORT_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>

                {/* limit dropdown */}
                <Select value={limit} onValueChange={handleLimitChange}>
                  <SelectTrigger className="w-full max-w-48">
                    <SelectValue placeholder="Show" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Show</SelectLabel>
                      <SelectItem value="6">6</SelectItem>
                      <SelectItem value="9">9</SelectItem>
                      <SelectItem value="12">12</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* empty state */}
            {meals.length === 0 && <NoMealsFound />}

            {/* grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {meals.map((meal: any) => (
                <MealCard1 key={meal?.id} meal={meal} />
              ))}
            </div>

            {/* pagination */}
            {meals.length > 0 && pagination.totalPages >= 1 && (
              <div className="mt-8 space-y-3">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        aria-disabled={
                          pagination.currentPage <= 1 ? "true" : undefined
                        }
                        className={
                          pagination.currentPage <= 1
                            ? "pointer-events-none opacity-50"
                            : ""
                        }
                        onClick={(e) => {
                          e.preventDefault();
                          handlePageChange(pagination.currentPage - 1);
                        }}
                      />
                    </PaginationItem>

                    {getPageNumbers(
                      pagination.currentPage,
                      pagination.totalPages,
                    ).map((p, idx) =>
                      p === "ellipsis" ? (
                        <PaginationItem key={`ellipsis-${idx}`}>
                          <PaginationEllipsis />
                        </PaginationItem>
                      ) : (
                        <PaginationItem key={p}>
                          <PaginationLink
                            href="#"
                            isActive={p === pagination.currentPage}
                            onClick={(e) => {
                              e.preventDefault();
                              handlePageChange(p);
                            }}
                          >
                            {p}
                          </PaginationLink>
                        </PaginationItem>
                      ),
                    )}

                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        aria-disabled={
                          pagination.currentPage >= pagination.totalPages
                            ? "true"
                            : undefined
                        }
                        className={
                          pagination.currentPage >= pagination.totalPages
                            ? "pointer-events-none opacity-50"
                            : ""
                        }
                        onClick={(e) => {
                          e.preventDefault();
                          handlePageChange(pagination.currentPage + 1);
                        }}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>

                <p className="text-center text-sm text-muted-foreground">
                  Page {pagination.currentPage} of {pagination.totalPages} ·{" "}
                  {pagination.totalItems} total meals
                </p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default MealLayout;
