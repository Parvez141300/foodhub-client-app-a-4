"use client";

import Link from "next/link";
import { Check, X as XIcon, Eye, Trash2, Star } from "lucide-react";
import { cn } from "@/lib/utils";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// ---------- types ----------
export type CompareMeal = {
  id: string;
  title: string;
  image_url: string;
  price: number;
  discount_price?: number | null;
  stock: number;
  is_available: boolean;
  is_featured?: boolean;
  is_official?: boolean;
  avg_rating?: number;
  total_reviews?: number;
  sold_count?: number;
  delivery_time?: string | null;
  delivery_fee?: number;
  sku?: string | null;
  category?: { id: string; name: string } | null;
  cuisine?: { id: string; name: string } | null;
  dietery?: { id: string; name: string } | null;
};

export type CompareItem = {
  id: string;
  meal_id: string;
  meal: CompareMeal;
};

// ---------- helpers ----------
const taka = (n: number) => `৳${n.toLocaleString("en-US")}`;

const effectivePrice = (meal: CompareMeal) => {
  const sale = Number(meal.discount_price ?? 0);
  return sale > 0 && sale < meal.price ? sale : meal.price;
};

type SpecRow = { name: string; values: (string | boolean)[] };

function buildSpecs(meals: CompareMeal[]): SpecRow[] {
  return [
    { name: "Category", values: meals.map((m) => m.category?.name ?? "—") },
    { name: "Cuisine", values: meals.map((m) => m.cuisine?.name ?? "—") },
    { name: "Dietary", values: meals.map((m) => m.dietery?.name ?? "—") },
    { name: "Stock", values: meals.map((m) => `${m.stock} units`) },
    {
      name: "Availability",
      values: meals.map((m) => m.is_available && m.stock > 0),
    },
    {
      name: "Rating",
      values: meals.map((m) =>
        m.avg_rating ? `${m.avg_rating.toFixed(1)} ★` : "No rating",
      ),
    },
    { name: "Reviews", values: meals.map((m) => String(m.total_reviews ?? 0)) },
    { name: "Sold", values: meals.map((m) => String(m.sold_count ?? 0)) },
    {
      name: "Delivery Time",
      values: meals.map((m) => m.delivery_time ?? "30-45 min"),
    },
    {
      name: "Delivery Fee",
      values: meals.map((m) =>
        m.delivery_fee && m.delivery_fee > 0 ? taka(m.delivery_fee) : "Free",
      ),
    },
    { name: "SKU", values: meals.map((m) => m.sku ?? "—") },
    { name: "Featured", values: meals.map((m) => !!m.is_featured) },
    { name: "Official", values: meals.map((m) => !!m.is_official) },
  ];
}

function renderValue(value: string | boolean) {
  if (typeof value === "boolean") {
    return value ? (
      <Check className="size-5 text-emerald-600" />
    ) : (
      <XIcon className="size-5 text-muted-foreground" />
    );
  }
  return value;
}

// ---------- component ----------
interface MealCompareTableProps {
  items: CompareItem[];
  onRemove: (mealId: string) => void;
  removingMealId?: string | null;
  className?: string;
}

const MealCompareTable = ({
  items,
  onRemove,
  removingMealId,
  className,
}: MealCompareTableProps) => {
  if (items.length === 0) return null;

  const meals = items.map((i) => i.meal);
  const specs = buildSpecs(meals);
  const colCount = items.length;

  return (
    <section className={cn("py-12 md:py-16", className)}>
      <div className="container mx-auto px-4">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
            Compare Meals
          </h2>
          <p className="mt-2 text-muted-foreground">
            See how these meals stack up against each other
          </p>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b-0 hover:bg-transparent">
                <TableHead className="w-48 border-r" />
                {items.map((item, index) => {
                  const meal = item.meal;
                  const finalPrice = effectivePrice(meal);
                  const hasDiscount = finalPrice < meal.price;
                  const inStock = meal.is_available && meal.stock > 0;
                  const isRemoving = removingMealId === item.meal_id;

                  return (
                    <TableHead
                      key={item.id}
                      className={cn(
                        "min-w-56 align-top text-center",
                        index < colCount - 1 && "border-r",
                      )}
                    >
                      <div className="pb-4">
                        {/* image */}
                        <div className="mx-auto size-44 overflow-hidden rounded-lg bg-muted">
                          <AspectRatio ratio={1}>
                            <img
                              src={meal.image_url}
                              alt={meal.title}
                              className="size-full object-cover"
                            />
                          </AspectRatio>
                        </div>

                        {/* badges */}
                        <div className="mt-2 flex h-6 items-center justify-center gap-1">
                          {meal.is_featured && (
                            <Badge variant="default" className="text-xs">
                              <Star className="size-3" /> Featured
                            </Badge>
                          )}
                          {meal.is_official && (
                            <Badge variant="outline" className="text-xs">
                              Official
                            </Badge>
                          )}
                          {!inStock && (
                            <Badge variant="destructive" className="text-xs">
                              Out of stock
                            </Badge>
                          )}
                        </div>

                        {/* title */}
                        <h3 className="mt-2 line-clamp-2 text-base leading-tight font-semibold">
                          {meal.title}
                        </h3>

                        {/* price */}
                        <div className="mt-1 flex min-h-6 items-center justify-center gap-2">
                          <span className="text-lg font-bold text-primary">
                            {taka(finalPrice)}
                          </span>
                          {hasDiscount && (
                            <span className="text-sm text-muted-foreground line-through">
                              {taka(meal.price)}
                            </span>
                          )}
                        </div>

                        {/* rating */}
                        <div className="mt-1 flex items-center justify-center gap-1">
                          <span className="text-amber-500">★</span>
                          <span className="text-sm">
                            {meal.avg_rating
                              ? meal.avg_rating.toFixed(1)
                              : "No rating"}
                          </span>
                          {meal.total_reviews !== undefined && (
                            <span className="text-xs text-muted-foreground">
                              ({meal.total_reviews})
                            </span>
                          )}
                        </div>

                        {/* action buttons */}
                        <div className="mt-4 flex gap-2">
                          <Button
                            asChild
                            size="sm"
                            variant="outline"
                            className="flex-1"
                          >
                            <Link href={`/meals/${meal.id}`}>
                              <Eye className="size-4" />
                              View
                            </Link>
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            className="flex-1"
                            onClick={() => onRemove(item.meal_id)}
                            disabled={isRemoving}
                          >
                            <Trash2 className="size-4" />
                            {isRemoving ? "..." : "Remove"}
                          </Button>
                        </div>
                      </div>
                    </TableHead>
                  );
                })}
              </TableRow>
            </TableHeader>

            <TableBody>
              {specs.map((spec) => (
                <TableRow key={spec.name}>
                  <TableCell className="border-r font-medium">
                    {spec.name}
                  </TableCell>
                  {spec.values.map((value, vIndex) => (
                    <TableCell
                      key={vIndex}
                      className={cn(
                        "text-center",
                        vIndex < spec.values.length - 1 && "border-r",
                      )}
                    >
                      <div className="flex items-center justify-center">
                        {renderValue(value)}
                      </div>
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </section>
  );
};

export default MealCompareTable;
