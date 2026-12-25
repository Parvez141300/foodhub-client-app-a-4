"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Check,
  X as XIcon,
  Eye,
  Trash2,
  Star,
  ShoppingCart,
  Loader2,
} from "lucide-react";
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

import { getCurrentUser } from "@/actions/user.action";
import { createCartWithCartItem } from "@/actions/cart.action";
import { Roles } from "@/constants/roles";

// ============================================================
// Types
// ============================================================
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

// ============================================================
// Helpers
// ============================================================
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

// ============================================================
// Component
// ============================================================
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
  const queryClient = useQueryClient();
  const [addingMealId, setAddingMealId] = useState<string | null>(null);

  // ============================================================
  // User — shared cache with MealCard1 / MealDetails
  // ============================================================
  const { data: userData } = useQuery({
    queryKey: ["current-user"],
    queryFn: async () => (await getCurrentUser())?.user ?? null,
    staleTime: 5 * 60 * 1000,
  });

  const isCustomer = userData?.role === Roles.CUSTOMER;

  // ============================================================
  // Add to cart mutation (one instance for the whole table)
  // ============================================================
  const addToCartMutation = useMutation({
    mutationFn: async ({ mealId }: { mealId: string }) => {
      if (!userData?.id) throw new Error("User not logged in");
      return await createCartWithCartItem({
        userId: userData.id,
        mealId,
        quantity: 1,
      });
    },
    onMutate: ({ mealId }) => {
      setAddingMealId(mealId);
      return { toastId: toast.loading("Adding to cart") };
    },
    onSuccess: (result, _vars, ctx) => {
      if (result?.id) {
        toast.success("Added to cart", { id: ctx?.toastId });
        queryClient.invalidateQueries({ queryKey: ["user-cart"] });
      } else {
        toast.error("Failed to add to cart", { id: ctx?.toastId });
      }
    },
    onError: (error: any, _vars, ctx) => {
      toast.error(error?.message ?? "Failed to add to cart", {
        id: ctx?.toastId,
      });
    },
    onSettled: () => setAddingMealId(null),
  });

  const handleAddToCart = (meal: CompareMeal) => {
    if (!userData) {
      toast.error("Please login to add to cart");
      return;
    }
    if (!isCustomer) {
      toast.error(`Only customers can add to cart (you are ${userData.role})`);
      return;
    }
    if (!meal.is_available || meal.stock <= 0) {
      toast.error("This meal is out of stock");
      return;
    }
    addToCartMutation.mutate({ mealId: meal.id });
  };

  /** Returns the reason a cart click is blocked ("" = allowed) */
  const getCartBlockReason = (meal: CompareMeal) => {
    if (!meal.is_available || meal.stock <= 0) return "Out of stock";
    if (!userData) return "Login as a customer to purchase";
    if (!isCustomer)
      return `Only customers can purchase (you are ${userData.role})`;
    return "";
  };

  // Early return AFTER hooks (rules of hooks)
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
                  const isAdding = addingMealId === meal.id;
                  const blockReason = getCartBlockReason(meal);
                  const canAdd = !blockReason;

                  return (
                    <TableHead
                      key={item.id}
                      className={cn(
                        "min-w-56 align-top text-center",
                        index < colCount - 1 && "border-r",
                      )}
                    >
                      <div className="pb-4">
                        {/* ✅ Next.js Image with fill — parent must be relative */}
                        <div className="relative mx-auto size-44 overflow-hidden rounded-lg bg-muted">
                          <AspectRatio ratio={1}>
                            <Image
                              src={
                                meal.image_url ||
                                "https://avatar.vercel.sh/shadcn1"
                              }
                              alt={meal.title}
                              fill
                              sizes="176px"
                              className="object-cover"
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

                        {/* ✅ action buttons — Add to Cart (primary), then View + Remove */}
                        <div className="mt-4 flex flex-col gap-2">
                          {/* ----- Add to Cart ----- */}
                          {!canAdd ? (
                            // Wrapped in span so `title` tooltip works
                            // on disabled buttons (Firefox/Safari don't fire
                            // pointer events on disabled <button>)
                            <span
                              title={blockReason}
                              className="inline-flex w-full"
                            >
                              <Button
                                size="sm"
                                disabled
                                className="w-full pointer-events-none"
                              >
                                <ShoppingCart className="size-4" />
                                Add to Cart
                              </Button>
                            </span>
                          ) : (
                            <Button
                              size="sm"
                              className="w-full"
                              onClick={() => handleAddToCart(meal)}
                              disabled={isAdding}
                            >
                              {isAdding ? (
                                <>
                                  <Loader2 className="size-4 animate-spin" />
                                  Adding...
                                </>
                              ) : (
                                <>
                                  <ShoppingCart className="size-4" />
                                  Add to Cart
                                </>
                              )}
                            </Button>
                          )}

                          {/* ----- View + Remove side by side ----- */}
                          <div className="flex gap-2">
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
