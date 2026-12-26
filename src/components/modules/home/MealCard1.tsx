"use client";

import { createCartWithCartItem } from "@/actions/cart.action";
import { getCurrentUser } from "@/actions/user.action";
import { createWishList } from "@/actions/wishlist.action";
import {
  createCompareWithCompareItem,
  getUserCompare,
} from "@/actions/compare.action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Roles } from "@/constants/roles";
import { cn } from "@/lib/utils";
import { IMeal } from "@/types/meal.type";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BadgeCheck,
  Check,
  Clock,
  Eye,
  GitCompareArrows,
  Heart,
  ShoppingCart,
  Star,
  StarHalf,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

// ============================================================
// Helpers
// ============================================================
const taka = (n: number) => `৳${n.toLocaleString("en-US")}`;

// discount_price is the FINAL selling price (not the amount off)
function getPricing(meal: any) {
  const price = Number(meal?.price ?? 0);
  const sale = Number(meal?.discount_price ?? 0);
  const now = Date.now();
  const active =
    sale > 0 &&
    sale < price &&
    (!meal?.discount_start || new Date(meal.discount_start).getTime() <= now) &&
    (!meal?.discount_end || new Date(meal.discount_end).getTime() >= now);
  return {
    price,
    final: active ? sale : price,
    off: active ? Math.round((1 - sale / price) * 100) : 0,
  };
}

function Stars({ rate }: { rate: number }) {
  const rounded = Math.round(rate * 2) / 2;
  return (
    <div className="flex gap-0.5" aria-label={`${rate.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className="relative size-3.5">
          <Star className="absolute inset-0 size-3.5 fill-muted stroke-muted-foreground/30" />
          {rounded >= n && (
            <Star className="absolute inset-0 size-3.5 fill-yellow-500 stroke-yellow-500" />
          )}
          {rounded === n - 0.5 && (
            <StarHalf className="absolute inset-0 size-3.5 fill-yellow-500 stroke-yellow-500" />
          )}
        </span>
      ))}
    </div>
  );
}

// ============================================================
// Component
// ============================================================
export function MealCard1({ meal }: { meal: IMeal }) {
  const [isHovered, setIsHovered] = useState(false);
  const queryClient = useQueryClient();

  const { price, final, off } = getPricing(meal);
  const inStock = !!meal?.is_available && (meal?.stock ?? 0) > 0;

  // ---------- user ----------
  const { data: userData } = useQuery({
    queryKey: ["current-user"],
    queryFn: async () => {
      const session = await getCurrentUser();
      return session?.user ?? null;
    },
    staleTime: 5 * 60 * 1000,
  });

  // ---------- compare state ----------
  const { data: compareData } = useQuery({
    queryKey: ["user-compare"],
    queryFn: () => getUserCompare(),
    staleTime: 60 * 1000,
  });
  const compare = compareData?.data ?? null;
  const isInCompare =
    compare?.compareItems?.some((item: any) => item.meal_id === meal.id) ??
    false;

  // ---------- role / purchase gating ----------
  const isCustomer = userData?.role === Roles.CUSTOMER;

  // ---------- add to cart ----------
  const { mutate: addToCartMutation, isPending: cartLoading } = useMutation({
    mutationFn: async (mealId: string) => {
      if (!userData?.id) throw new Error("User not logged in");
      return await createCartWithCartItem({
        userId: userData.id,
        mealId,
        quantity: 1,
      });
    },
    onMutate: () => ({ toastId: toast.loading("Adding to cart") }),
    onSuccess: (result, _mealId, context) => {
      if (result?.id) {
        toast.success(`Added 1 x ${meal?.title} to cart`, {
          id: context?.toastId,
        });
        queryClient.invalidateQueries({ queryKey: ["user-cart"] });
      } else {
        toast.error("Failed to add to cart", { id: context?.toastId });
      }
    },
    onError: (error: any, _mealId, context) => {
      toast.error(error?.message ?? "Something went wrong", {
        id: context?.toastId,
      });
    },
  });

  /**
   * Always clickable — guards fire a toast instead of blocking the click.
   * Order: stock → login → role
   * (Stock first — telling a logged-out user "login" for an out-of-stock
   *  meal is misleading, since they still couldn't add it after login.)
   */
  const handleAddToCart = (mealId: string) => {
    if (!inStock) {
      return toast.error("This meal is out of stock");
    }
    if (!userData) {
      return toast.error("Please log in to add this meal to your cart");
    }
    if (!isCustomer) {
      return toast.error(
        `Only customers can add to cart (you are ${userData.role})`,
      );
    }
    addToCartMutation(mealId);
  };

  // ---------- add to wishlist ----------
  const { mutate: addToWishlistMutation, isPending: wishListLoading } =
    useMutation({
      mutationFn: (mealId: string) => createWishList(mealId),
      onMutate: () => ({ toastId: toast.loading("Adding to wish list") }),
      onSuccess: (result, _mealId, context) => {
        if (result?.id) {
          toast.success(`Added ${meal?.title} to wish list`, {
            id: context?.toastId,
          });
          queryClient.invalidateQueries({ queryKey: ["user-wishlist"] });
        } else {
          toast.error("This item is already in your Wish List", {
            id: context?.toastId,
          });
        }
      },
      onError: (error: any, _mealId, context) => {
        toast.error(error?.message ?? "Failed to add to wish list", {
          id: context?.toastId,
        });
      },
    });

  /**
   * Wishlist has no stock check — users often wishlist out-of-stock meals
   * so they can be notified when restocked.
   */
  const handleAddToWishlist = (mealId: string) => {
    if (!userData) {
      return toast.error("Please log in to save this meal to your wishlist");
    }
    if (!isCustomer) {
      return toast.error(
        `Only customers can add to wish list (you are ${userData.role})`,
      );
    }
    addToWishlistMutation(mealId);
  };

  // ---------- add to compare (session-only, no user gate) ----------
  const { mutate: addToCompareMutation, isPending: compareLoading } =
    useMutation({
      mutationFn: (mealId: string) => createCompareWithCompareItem({ mealId }),
      onMutate: () => ({ toastId: toast.loading("Adding to compare") }),
      onSuccess: (result, _mealId, context) => {
        if (result?.id) {
          toast.success(`Added ${meal?.title} to compare`, {
            id: context?.toastId,
          });
          queryClient.invalidateQueries({ queryKey: ["user-compare"] });
        } else {
          toast.error("Failed to add to compare", {
            id: context?.toastId,
          });
        }
      },
      onError: (error: any, _mealId, context) => {
        toast.error(error?.message ?? "Failed to add to compare", {
          id: context?.toastId,
        });
      },
    });

  const handleAddToCompare = (mealId: string) => {
    if (isInCompare) {
      return toast.info("This meal is already in your compare list", {
        description:
          "Remove it from the compare page if you want to change items.",
      });
    }
    addToCompareMutation(mealId);
  };

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <Card
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative w-full pt-0 hover:shadow-xl transition-shadow flex flex-col"
    >
      {/* ================= IMAGE ================= */}
      <div className="relative w-full h-48 overflow-hidden">
        <Image
          src={meal?.image_url || "https://avatar.vercel.sh/shadcn1"}
          alt={meal?.title}
          fill
          loading="lazy"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className={cn(
            "w-full object-cover transition-transform duration-500",
            isHovered && "scale-110",
          )}
        />
        <div
          className={cn(
            "absolute inset-0 bg-black/40 transition-opacity duration-500",
            isHovered ? "opacity-100" : "opacity-0",
          )}
        />

        {/* ---- Left badge: Official ---- */}
        {meal?.is_official && (
          <span className="absolute left-0 top-3 z-30 flex items-center gap-1 rounded-r-full bg-rose-600 py-1 pl-2 pr-3 text-xs font-semibold text-white">
            <BadgeCheck className="size-3.5" />
            Official
          </span>
        )}

        {/* ---- Right badges: Discount % + Featured ---- */}
        <div className="absolute right-2 top-3 z-30 flex flex-col items-end gap-1">
          {off > 0 && (
            <Badge variant="destructive" className="text-xs">
              -{off}%
            </Badge>
          )}
          {meal?.is_featured && (
            <Badge className="bg-yellow-500 hover:bg-yellow-600 text-white text-xs">
              <Star className="size-3" /> Featured
            </Badge>
          )}
        </div>

        {/* ---- Hover action buttons ---- */}
        <div
          className={cn(
            "absolute z-20 inset-0 flex items-center justify-center gap-3 transition-all duration-300",
            isHovered ? "opacity-100 translate-y-14" : "opacity-0",
          )}
        >
          {/* ----- Cart — always clickable, handler toasts on block ----- */}
          <Button
            aria-label="Add to cart"
            title={
              !inStock
                ? "Out of stock"
                : !userData
                  ? "Login to add to cart"
                  : !isCustomer
                    ? `Only customers can purchase (you are ${userData.role})`
                    : "Add to cart"
            }
            onClick={() => handleAddToCart(meal?.id)}
            className="rounded-full w-10 h-10 hover:bg-primary hover:text-secondary duration-500"
            variant={isHovered ? "secondary" : "default"}
            disabled={cartLoading}
          >
            <ShoppingCart className="w-5 h-5" />
          </Button>

          {/* ----- Wishlist — always clickable, handler toasts on block ----- */}
          <Button
            aria-label="Add to wish list"
            title={
              !userData
                ? "Login to add to wish list"
                : !isCustomer
                  ? `Only customers can wishlist (you are ${userData.role})`
                  : "Add to wish list"
            }
            onClick={() => handleAddToWishlist(meal?.id)}
            className="rounded-full w-10 h-10 hover:bg-primary hover:text-secondary duration-500"
            variant={isHovered ? "secondary" : "default"}
            disabled={wishListLoading}
          >
            <Heart className="w-5 h-5" />
          </Button>

          {/* ----- Compare ----- */}
          <Button
            aria-label={isInCompare ? "Already in compare" : "Add to compare"}
            title={
              isInCompare ? "Already in your compare list" : "Add to compare"
            }
            onClick={() => handleAddToCompare(meal?.id)}
            className={cn(
              "rounded-full w-10 h-10 duration-500",
              isInCompare
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "hover:bg-primary hover:text-secondary",
            )}
            variant={
              isInCompare ? "default" : isHovered ? "secondary" : "default"
            }
            disabled={compareLoading}
          >
            {isInCompare ? (
              <Check className="w-5 h-5" />
            ) : (
              <GitCompareArrows className="w-5 h-5" />
            )}
          </Button>

          {/* ----- View ----- */}
          <Button
            asChild
            className="rounded-full w-10 h-10 hover:bg-primary hover:text-secondary duration-500"
            variant={isHovered ? "secondary" : "default"}
          >
            <Link href={`/meals/${meal?.id}`} aria-label="View meal">
              <Eye className="w-5 h-5" />
            </Link>
          </Button>
        </div>
      </div>

      {/* ================= HEADER: title + stock + rating ================= */}
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="line-clamp-1 flex-1 text-base">
            {meal?.title}
          </CardTitle>
          <Badge
            variant={inStock ? "secondary" : "destructive"}
            className="shrink-0 text-xs"
          >
            {inStock ? `${meal?.stock ?? 0} left` : "Out of Stock"}
          </Badge>
        </div>

        {/* Rating + sold count row */}
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          {(meal?.total_reviews ?? 0) > 0 ? (
            <>
              <Stars rate={Number(meal?.avg_rating ?? 0)} />
              <span className="text-muted-foreground">
                {Number(meal?.avg_rating ?? 0).toFixed(1)} (
                {meal?.total_reviews})
              </span>
            </>
          ) : (
            <span className="text-muted-foreground">No reviews yet</span>
          )}
          {(meal?.sold_count ?? 0) > 0 && (
            <span className="text-muted-foreground">
              • {meal?.sold_count} sold
            </span>
          )}
        </div>
      </CardHeader>

      {/* ================= CONTENT ================= */}
      <CardContent className="flex flex-1 flex-col gap-2 pb-3 pt-1">
        {/* Delivery row */}
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="size-3" />
            {meal?.delivery_time || "30-45 min"}
          </span>
          <span className="flex items-center gap-1">
            <Truck className="size-3" />
            {meal?.delivery_fee && meal.delivery_fee > 0
              ? taka(meal.delivery_fee)
              : "Free"}
          </span>
        </div>

        {/* Category / Cuisine / Dietary badges */}
        {(meal?.category || meal?.cuisine || meal?.dietery) && (
          <div className="flex flex-wrap gap-1">
            {meal?.category && (
              <Badge variant="secondary" className="text-xs">
                {meal.category.name}
              </Badge>
            )}
            {meal?.cuisine && (
              <Badge variant="outline" className="text-xs">
                {meal.cuisine.name}
              </Badge>
            )}
            {meal?.dietery && (
              <Badge variant="outline" className="text-xs">
                {meal.dietery.name}
              </Badge>
            )}
          </div>
        )}

        {/* Tags */}
        <div className="flex min-h-5 flex-wrap gap-1">
          {(meal?.tags ?? []).slice(0, 3).map((tag: string) => (
            <Badge key={tag} variant="outline" className="text-xs capitalize">
              #{tag.replace(/-/g, " ")}
            </Badge>
          ))}
        </div>
      </CardContent>

      {/* ================= FOOTER ================= */}
      <CardFooter className="flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-2 min-w-0">
          <span className="text-lg font-bold text-primary">{taka(final)}</span>
          {off > 0 && (
            <span className="text-sm text-muted-foreground line-through">
              {taka(price)}
            </span>
          )}
        </div>
        <Button size="sm" asChild className="shrink-0">
          <Link href={`/meals/${meal?.id}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
