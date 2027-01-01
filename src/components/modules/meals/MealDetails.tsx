"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import DOMPurify from "isomorphic-dompurify";
import {
  BadgeCheck,
  Check,
  CircleCheck,
  CircleX,
  Clock,
  GitCompare,
  Heart,
  Minus,
  Plus,
  Share2,
  ShoppingCart,
  Star,
  StarHalf,
  Store,
  Truck,
} from "lucide-react";

import { getMealById } from "@/actions/meal.action";
import { getCurrentUser } from "@/actions/user.action";
import { createCartWithCartItem } from "@/actions/cart.action";
import { createWishList } from "@/actions/wishlist.action";
import {
  createCompareWithCompareItem,
  getUserCompare,
} from "@/actions/compare.action";
import { Roles } from "@/constants/roles";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MealImageCarousel from "./MealImageCarousel";
import MealDetailsSkeleton from "./MealDetailsSkeleton";
import MealReviews from "./reviews/MealReviews";
import DiscountTimer from "./DiscountTimer";

// ============================================================
// Helpers
// ============================================================
const initials = (name?: string) =>
  name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const taka = (n: number) => `৳${Number(n ?? 0).toLocaleString("en-US")}`;

function getPricing(meal: any) {
  const price = Number(meal?.price ?? 0);
  const sale = Number(meal?.discount_price ?? 0);
  const now = Date.now();

  const startOk =
    !meal?.discount_start || new Date(meal.discount_start).getTime() <= now;
  const endOk =
    !meal?.discount_end || new Date(meal.discount_end).getTime() >= now;

  const hasDiscountData = sale > 0 && sale < price;
  const active = hasDiscountData && startOk && endOk;
  const discountUpcoming =
    hasDiscountData &&
    !!meal?.discount_start &&
    new Date(meal.discount_start).getTime() > now;

  return {
    price,
    final: active ? sale : price,
    off: active && price > 0 ? Math.round((1 - sale / price) * 100) : 0,
    hasDiscountData,
    discountUpcoming,
  };
}

function cleanDescription(html: string) {
  DOMPurify.addHook("uponSanitizeAttribute", (_node, data) => {
    if (data.attrName !== "style") return;
    const weight = data.attrValue.match(/font-weight:\s*(bold|[5-9]00)/i)?.[1];
    if (weight) data.attrValue = `font-weight: ${weight}`;
    else data.keepAttr = false;
  });
  const clean = DOMPurify.sanitize(html, {
    FORBID_ATTR: ["class", "id"],
    FORBID_TAGS: ["style"],
  });
  DOMPurify.removeHook("uponSanitizeAttribute");
  return clean;
}

const descriptionStyles = [
  "w-full text-base leading-7 text-muted-foreground wrap-break-word",
  "[&_:is(h1,h2,h3,h4,[aria-level])]:mt-6 [&_:is(h1,h2,h3,h4,[aria-level])]:mb-3",
  "[&_:is(h1,h2,h3,h4,[aria-level])]:text-xl [&_:is(h1,h2,h3,h4,[aria-level])]:font-semibold",
  "[&_:is(h1,h2,h3,h4,[aria-level])]:text-foreground [&_:is(b,strong)]:text-foreground",
  "[&_p]:mb-4 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6",
  "[&_li]:mb-2 [&_a]:text-primary [&_a]:underline",
].join(" ");

// ============================================================
// Component
// ============================================================
export default function MealDetails({ id }: { id: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [quantity, setQuantity] = useState(1);

  // ============================================================
  // QUERIES
  // ============================================================
  const { data: user } = useQuery({
    queryKey: ["current-user"],
    queryFn: async () => (await getCurrentUser())?.user ?? null,
    staleTime: 5 * 60 * 1000,
  });

  const {
    data: meal,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["meal", id],
    queryFn: async () => {
      const res: any = await getMealById(id);
      // unwrap { success, message, data } / { data } / raw
      return res?.data ?? res;
    },
    staleTime: 60 * 1000,
  });

  // ============================================================
  // COMPARE
  // ============================================================
  const { data: compareData } = useQuery({
    queryKey: ["user-compare"],
    queryFn: () => getUserCompare(),
    staleTime: 60 * 1000,
  });

  const compare = (compareData as any)?.data ?? compareData ?? null;
  const isInCompare =
    compare?.compareItems?.some((item: any) => item.meal_id === id) ?? false;

  // ============================================================
  // MUTATIONS
  // ============================================================
  const addToCart = useMutation({
    mutationFn: createCartWithCartItem,
    onMutate: () => ({ toastId: toast.loading("Adding to cart") }),
    onSuccess: (result: any, vars: any, ctx) => {
      const data = result?.data ?? result;
      if (!data?.id)
        return toast.error("Failed to add to cart", { id: ctx?.toastId });
      toast.success(`Added ${vars.quantity} x ${meal?.title} to cart`, {
        id: ctx?.toastId,
      });
      queryClient.invalidateQueries({ queryKey: ["user-cart"] });
      queryClient.invalidateQueries({ queryKey: ["meal", id] });
    },
    onError: (e: any, _v, ctx) =>
      toast.error(e?.message || "Failed to add to cart", { id: ctx?.toastId }),
  });

  const addToWishlist = useMutation({
    mutationFn: () => createWishList(id),
    onMutate: () => ({ toastId: toast.loading("Adding to wishlist") }),
    onSuccess: (result: any, _v, ctx) => {
      const data = result?.data ?? result;
      if (!data?.id)
        return toast.error("Already in your wishlist", { id: ctx?.toastId });
      toast.success(`Added ${meal?.title} to wishlist`, { id: ctx?.toastId });
      queryClient.invalidateQueries({ queryKey: ["user-wishlist"] });
    },
    onError: (e: any, _v, ctx) =>
      toast.error(e?.message || "Failed to add to wishlist", {
        id: ctx?.toastId,
      }),
  });

  const addToCompare = useMutation({
    mutationFn: () => createCompareWithCompareItem({ mealId: id }),
    onMutate: () => ({ toastId: toast.loading("Adding to compare") }),
    onSuccess: (result: any, _v, ctx) => {
      const data = result?.data ?? result;
      if (!data?.id) {
        return toast.error("Failed to add to compare", { id: ctx?.toastId });
      }
      toast.success(`Added ${meal?.title} to compare`, { id: ctx?.toastId });
      queryClient.invalidateQueries({ queryKey: ["user-compare"] });
    },
    onError: (e: any, _v, ctx) =>
      toast.error(e?.message || "Failed to add to compare", {
        id: ctx?.toastId,
      }),
  });

  // ============================================================
  // GUARDS
  // ============================================================
  if (isLoading) return <MealDetailsSkeleton />;

  if (isError || !meal)
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <h2 className="text-2xl font-bold">Meal not found</h2>
        <Button asChild>
          <Link href="/meals">Browse meals</Link>
        </Button>
      </div>
    );

  // ---- safe normalization (missing data fallback) ----
  const stock = Number(meal.stock ?? 0);
  const isAvailable = meal.is_available ?? true;
  const inStock = Boolean(isAvailable) && stock > 0;
  const qty = Math.min(quantity, Math.max(stock, 1));

  const { price, final, off, hasDiscountData, discountUpcoming } =
    getPricing(meal);

  const lowStock = inStock && stock <= 5;
  const count = Number(meal.total_reviews ?? 0);
  const average = Number(meal.avg_rating ?? 0);
  const soldCount = Number(meal.sold_count ?? 0);
  const tags: string[] = Array.isArray(meal.tags) ? meal.tags : [];
  const images: any[] = Array.isArray(meal.images) ? meal.images : [];

  const description = cleanDescription(meal.description ?? "");
  const isHtml = /<[a-z][^>]*>/i.test(description);

  const provider = meal.provider ?? null;

  const requireCustomer = (action: string) => {
    if (!user) return void toast.error(`Log in to ${action}`);
    if (user.role !== Roles.CUSTOMER)
      return void toast.error(`Only customers can ${action}`);
    return user;
  };

  const handleAdd = (buyNow = false) => {
    const customer = requireCustomer("add to cart");
    if (!customer) return;
    addToCart.mutate(
      { userId: customer.id, mealId: id, quantity: qty },
      {
        onSuccess: (r: any) => {
          const data = r?.data ?? r;
          if (buyNow && data?.id) router.push("/cart");
        },
      },
    );
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: meal.title, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Link copied");
      }
    } catch (e: any) {
      if (e?.name !== "AbortError") toast.error("Could not share the link");
    }
  };

  const handleCompareClick = () => {
    if (isInCompare) {
      router.push("/compare");
      return;
    }
    addToCompare.mutate();
  };

  const details = [
    ["Category", meal.category?.name ?? "Not listed"],
    ["Cuisine", meal.cuisine?.name ?? "Not listed"],
    ["Dietary", meal.dietery?.name ?? "Not listed"],
    ["Minimum order", "৳150"],
    ["SKU", meal.sku ?? "Not listed"],
  ];

  const disabled = !inStock || addToCart.isPending;

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <section className="pb-28 pt-8 lg:py-16">
      <div className="container mx-auto px-4">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex gap-2 text-sm text-muted-foreground"
        >
          <Link href="/" className="hover:text-primary">
            Home
          </Link>
          /
          <Link href="/meals" className="hover:text-primary">
            Meals
          </Link>
          /<span className="truncate text-foreground">{meal.title}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* ================= LEFT: IMAGE CAROUSEL ================= */}
          <div className="min-w-0">
            <MealImageCarousel
              key={id}
              mainImage={meal.image_url}
              images={[...images].sort(
                (a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
              )}
              alt={meal.title}
            >
              <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap gap-2">
                {off > 0 && <Badge variant="destructive">{off}% off</Badge>}
                {discountUpcoming && (
                  <Badge variant="secondary">Coming soon</Badge>
                )}
                {meal.is_featured && <Badge>Featured</Badge>}
              </div>
            </MealImageCarousel>
          </div>

          {/* ================= RIGHT: PRODUCT INFO ================= */}
          <div className="min-w-0 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <Badge variant={inStock ? "secondary" : "destructive"}>
                  {inStock ? <CircleCheck /> : <CircleX />}
                  {inStock ? "In stock" : "Out of stock"}
                </Badge>
                {lowStock && (
                  <Badge variant="destructive">Only {stock} left</Badge>
                )}
                {meal.is_official && (
                  <Badge variant="outline">
                    <BadgeCheck />
                    Official
                  </Badge>
                )}
              </div>

              <h1 className="text-4xl font-bold tracking-tight wrap-break-word lg:text-5xl">
                {meal.title}
              </h1>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <Stars rate={average} count={count} />
                {soldCount > 0 && (
                  <span className="text-sm text-muted-foreground">
                    {soldCount} sold
                  </span>
                )}
              </div>

              {/* ---- Pricing ---- */}
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-3xl font-bold text-primary">
                  {taka(final)}
                </span>
                {off > 0 && (
                  <>
                    <span className="text-lg text-muted-foreground line-through">
                      {taka(price)}
                    </span>
                    <Badge variant="destructive">
                      Save {taka(price - final)}
                    </Badge>
                  </>
                )}
                {discountUpcoming && (
                  <Badge variant="secondary">
                    Will be {taka(Number(meal.discount_price))}
                  </Badge>
                )}
              </div>

              {/* 🆕 React-Bits style countdown */}
              {hasDiscountData &&
                (meal.discount_start || meal.discount_end) && (
                  <DiscountTimer
                    startDate={meal.discount_start}
                    endDate={meal.discount_end}
                  />
                )}
            </div>

            {/* ---- Delivery info ---- */}
            <div className="grid grid-cols-2 divide-x rounded-xl border">
              {[
                [Clock, "Delivery time", meal.delivery_time || "30-45 min"],
                [
                  Truck,
                  "Delivery fee",
                  meal.delivery_fee ? taka(Number(meal.delivery_fee)) : "Free",
                ],
              ].map(([Icon, label, value]: any) => (
                <div key={label} className="flex items-center gap-3 p-4">
                  <Icon className="size-5 shrink-0 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="text-sm font-semibold">{value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* ---- Quantity selector ---- */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-full border p-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full"
                  aria-label="Decrease quantity"
                  disabled={qty <= 1}
                  onClick={() => setQuantity(qty - 1)}
                >
                  <Minus />
                </Button>
                <span
                  className="w-10 text-center font-bold tabular-nums"
                  aria-live="polite"
                >
                  {qty}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full"
                  aria-label="Increase quantity"
                  disabled={qty >= stock}
                  onClick={() => setQuantity(qty + 1)}
                >
                  <Plus />
                </Button>
              </div>
              <span className="text-sm text-muted-foreground">
                {stock} available
              </span>
            </div>

            {/* ---- Action buttons ---- */}
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <Button
                  size="lg"
                  disabled={disabled}
                  onClick={() => handleAdd()}
                >
                  <ShoppingCart />
                  Add to cart · {taka(final * qty)}
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  disabled={disabled}
                  onClick={() => handleAdd(true)}
                >
                  Buy now
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <Button
                  variant="outline"
                  disabled={addToWishlist.isPending}
                  onClick={() =>
                    requireCustomer("save to your wishlist") &&
                    addToWishlist.mutate()
                  }
                >
                  <Heart />
                  Wishlist
                </Button>

                <Button
                  variant={isInCompare ? "default" : "outline"}
                  onClick={handleCompareClick}
                  disabled={addToCompare.isPending}
                  title={
                    isInCompare
                      ? "Already in compare · Click to view"
                      : "Add to compare"
                  }
                >
                  {isInCompare ? (
                    <>
                      <Check /> In Compare
                    </>
                  ) : (
                    <>
                      <GitCompare /> Compare
                    </>
                  )}
                </Button>

                <Button variant="outline" onClick={handleShare}>
                  <Share2 />
                  Share
                </Button>
              </div>
            </div>

            {/* ---- Details list ---- */}
            <dl>
              {details.map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b py-3 text-sm last:border-b-0"
                >
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>

            {/* ---- Tags ---- */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <Badge key={t} variant="outline">
                    #{t}
                  </Badge>
                ))}
              </div>
            )}

            {/* ---- Provider card ---- */}
            {provider && (
              <div className="flex flex-wrap items-center gap-3 rounded-xl border p-4">
                <Avatar className="size-12">
                  <AvatarImage src={provider.image || undefined} />
                  <AvatarFallback>{initials(provider.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-semibold">
                    {provider.name ?? "Unknown Provider"}
                  </p>
                  {provider.email && (
                    <p className="break-all text-muted-foreground">
                      {provider.email}
                    </p>
                  )}
                  {provider.phone && (
                    <p className="text-muted-foreground">{provider.phone}</p>
                  )}
                </div>
                {provider.id && (
                  <Button variant="outline" asChild>
                    <Link href={`/providers/${provider.id}`} target="_blank">
                      <Store />
                      View meals
                    </Link>
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ================= TABS ================= */}
        <Tabs defaultValue="description" className="mt-16 flex w-full flex-col">
          <TabsList>
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="reviews">Reviews ({count})</TabsTrigger>
          </TabsList>

          <TabsContent value="description" className="w-full pt-6">
            {!description ? (
              <p className="text-muted-foreground">No description added yet.</p>
            ) : isHtml ? (
              <div
                className={descriptionStyles}
                dangerouslySetInnerHTML={{ __html: description }}
              />
            ) : (
              <div
                className={`${descriptionStyles} whitespace-pre-line`}
                dangerouslySetInnerHTML={{ __html: description }}
              />
            )}
          </TabsContent>

          <TabsContent
            value="reviews"
            forceMount
            className="pt-6 data-[state=inactive]:hidden"
          >
            <MealReviews
              mealId={id}
              averageRating={average}
              totalReviews={count}
              currentUserId={user?.id}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* ================= MOBILE BUY BAR ================= */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t bg-background/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div>
          <p className="text-xs text-muted-foreground">
            {qty} item{qty > 1 ? "s" : ""}
          </p>
          <p className="text-lg font-bold">{taka(final * qty)}</p>
        </div>
        <Button
          size="lg"
          className="flex-1"
          disabled={disabled}
          onClick={() => handleAdd()}
        >
          <ShoppingCart />
          {inStock ? "Add to cart" : "Out of stock"}
        </Button>
      </div>
    </section>
  );
}

// ============================================================
// Stars
// ============================================================
function Stars({ rate, count }: { rate: number; count?: number }) {
  const rounded = Math.round(rate * 2) / 2;
  return (
    <div className="flex items-center gap-2">
      <div
        className="flex gap-1"
        role="img"
        aria-label={`${rate.toFixed(1)} out of 5`}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className="relative size-4">
            <Star className="absolute size-4 fill-muted stroke-muted-foreground/30" />
            {rounded >= n && (
              <Star className="absolute size-4 fill-yellow-500 stroke-yellow-500" />
            )}
            {rounded === n - 0.5 && (
              <StarHalf className="absolute size-4 fill-yellow-500 stroke-yellow-500" />
            )}
          </span>
        ))}
      </div>
      {count !== undefined && (
        <span className="text-sm text-muted-foreground">
          {count} {count === 1 ? "review" : "reviews"}
        </span>
      )}
    </div>
  );
}
