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
  Eye,
  GitCompareArrows,
  Heart,
  ShoppingCart,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

export function MealCard1({ meal }: { meal: IMeal }) {
  const [isHovered, setIsHovered] = useState(false);
  const queryClient = useQueryClient();

  // ============================================================
  // USER — TanStack Query (shared cache with MealDetailsPage)
  // ============================================================
  const { data: userData } = useQuery({
    queryKey: ["current-user"],
    queryFn: async () => {
      const session = await getCurrentUser();
      return session?.user ?? null;
    },
    staleTime: 5 * 60 * 1000,
  });

  // ============================================================
  // COMPARE — check if this meal is already in the list
  // ============================================================
  const { data: compareData } = useQuery({
    queryKey: ["user-compare"],
    queryFn: () => getUserCompare(),
    staleTime: 60 * 1000,
  });

  const compare = compareData?.data ?? null;
  const isInCompare =
    compare?.compareItems?.some((item: any) => item.meal_id === meal.id) ??
    false;

  // ============================================================
  // ROLE / STATE DERIVATIONS
  // ============================================================
  const isCustomer = userData?.role === Roles.CUSTOMER;

  const purchaseBlockReason = !meal.is_available
    ? "This meal is out of stock"
    : !userData
      ? "Login as a customer to continue"
      : !isCustomer
        ? `Only customers can purchase (you are ${userData.role})`
        : "";

  // ============================================================
  // ADD TO CART
  // ============================================================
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

  const handleAddToCart = (mealId: string) => {
    if (!userData) {
      toast.error("User Need to login to add to cart");
      return;
    }
    if (!isCustomer) {
      toast.error(`Only customers can add to cart (you are ${userData.role})`);
      return;
    }
    if (!meal.is_available) {
      toast.error("This meal is out of stock");
      return;
    }
    addToCartMutation(mealId);
  };

  // ============================================================
  // ADD TO WISHLIST
  // ============================================================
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

  const handleAddToWishlist = (mealId: string) => {
    if (!userData) {
      toast.error("User Need to login to add to wish list");
      return;
    }
    if (!isCustomer) {
      toast.error(
        `Only customers can add to wish list (you are ${userData.role})`,
      );
      return;
    }
    addToWishlistMutation(mealId);
  };

  // ============================================================
  // ADD TO COMPARE  ✅ NEW
  // ============================================================
  const { mutate: addToCompareMutation, isPending: compareLoading } =
    useMutation({
      // No user guard needed — the server action handles guest via session cookie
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
    // Already in compare → friendly message, don't fire a redundant request
    if (isInCompare) {
      toast.info("This meal is already in your compare list", {
        description:
          "Remove it from the compare page if you want to change items.",
      });
      return;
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
      className="relative w-full pt-0 hover:shadow-xl"
    >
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

        {/* Official badge */}
        {meal?.is_official && (
          <span className="absolute left-0 top-3 z-30 flex items-center gap-1 rounded-r-full bg-rose-600 py-1 pl-2 pr-3 text-xs font-semibold text-white">
            <BadgeCheck className="size-3.5" />
            Official
          </span>
        )}

        {/* Hover action buttons */}
        <div
          className={cn(
            "absolute z-20 inset-0 flex items-center justify-center gap-4 transition-all duration-300",
            isHovered ? "opacity-100 translate-y-14" : "opacity-0",
          )}
        >
          {/* ----- Add to Cart ----- */}
          {purchaseBlockReason ? (
            <span title={purchaseBlockReason} className="inline-flex">
              <Button
                aria-label="Add to cart"
                className="rounded-full w-10 h-10 pointer-events-none"
                variant={isHovered ? "secondary" : "default"}
                disabled
              >
                <ShoppingCart className="w-5 h-5" />
              </Button>
            </span>
          ) : (
            <Button
              aria-label="Add to cart"
              onClick={() => handleAddToCart(meal?.id)}
              className="rounded-full w-10 h-10 hover:bg-primary hover:text-secondary duration-500"
              variant={isHovered ? "secondary" : "default"}
              disabled={cartLoading}
            >
              <ShoppingCart className="w-5 h-5" />
            </Button>
          )}

          {/* ----- Add to Wishlist ----- */}
          {purchaseBlockReason ? (
            <span title={purchaseBlockReason} className="inline-flex">
              <Button
                aria-label="Add to wish list"
                className="rounded-full w-10 h-10 pointer-events-none"
                variant={isHovered ? "secondary" : "default"}
                disabled
              >
                <Heart className="w-5 h-5" />
              </Button>
            </span>
          ) : (
            <Button
              aria-label="Add to wish list"
              onClick={() => handleAddToWishlist(meal?.id)}
              className="rounded-full w-10 h-10 hover:bg-primary hover:text-secondary duration-500"
              variant={isHovered ? "secondary" : "default"}
              disabled={wishListLoading}
            >
              <Heart className="w-5 h-5" />
            </Button>
          )}

          {/* ----- Compare  ✅ NOW WIRED ----- */}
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
            {/* checkmark when already in compare; icon otherwise */}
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

      <CardHeader className="flex items-center justify-between">
        <CardTitle>{meal?.title}</CardTitle>
        <Badge variant="secondary">
          {meal?.is_available ? (
            <>In Stock: ({meal?.stock})</>
          ) : (
            <>Out of Stock</>
          )}
        </Badge>
      </CardHeader>

      <CardContent className="flex min-h-5 flex-wrap gap-1.5">
        {meal?.tags?.slice(0, 3).map((tag) => (
          <Badge key={tag} variant="outline" className="capitalize">
            {tag.replace(/-/g, " ")}
          </Badge>
        ))}
      </CardContent>

      <CardFooter className="flex justify-between items-center">
        <h3 className="text-lg font-bold">Price: {meal?.price}tk</h3>
        <Button asChild>
          <Link href={`/meals/${meal?.id}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
