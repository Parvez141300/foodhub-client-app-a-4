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
import { createMealReview, getMealReview } from "@/actions/review.action";
import {
  createCompareWithCompareItem,
  getUserCompare,
} from "@/actions/compare.action";
import { Roles } from "@/constants/roles";
import { Rating } from "@/components/reui/rating";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MealImageCarousel from "./MealImageCarousel";
import MealDetailsSkeleton from "./MealDetailsSkeleton";

const initials = (name?: string) =>
  name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const taka = (n: number) => `৳${n.toLocaleString("en-US")}`;

// Assumes discount_price is the final selling price, not the amount off
function getPricing(meal: any) {
  const price = Number(meal.price);
  const sale = Number(meal.discount_price);
  const now = Date.now();
  const active =
    sale > 0 &&
    sale < price &&
    (!meal.discount_start || new Date(meal.discount_start).getTime() <= now) &&
    (!meal.discount_end || new Date(meal.discount_end).getTime() >= now);
  return {
    price,
    final: active ? sale : price,
    off: active ? Math.round((1 - sale / price) * 100) : 0,
  };
}

// Drops pasted fonts and colors but keeps bold text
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

// Works without the typography plugin; [aria-level] covers pasted headings
const descriptionStyles = [
  "w-full text-base leading-7 text-muted-foreground wrap-break-word",
  "[&_:is(h1,h2,h3,h4,[aria-level])]:mt-6 [&_:is(h1,h2,h3,h4,[aria-level])]:mb-3",
  "[&_:is(h1,h2,h3,h4,[aria-level])]:text-xl [&_:is(h1,h2,h3,h4,[aria-level])]:font-semibold",
  "[&_:is(h1,h2,h3,h4,[aria-level])]:text-foreground [&_:is(b,strong)]:text-foreground",
  "[&_p]:mb-4 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6",
  "[&_li]:mb-2 [&_a]:text-primary [&_a]:underline",
].join(" ");

export default function MealDetails({ id }: { id: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(0);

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
    queryFn: () => getMealById(id),
    staleTime: 60 * 1000,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["meal-reviews", id],
    queryFn: async () => (await getMealReview(id))?.reviews ?? [],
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
    compare?.compareItems?.some((item: any) => item.meal_id === id) ?? false;

  // ============================================================
  // MUTATIONS
  // ============================================================
  const addToCart = useMutation({
    mutationFn: createCartWithCartItem,
    onMutate: () => ({ toastId: toast.loading("Adding to cart") }),
    onSuccess: (result: any, vars: any, ctx) => {
      if (!result?.id)
        return toast.error("Failed to add to cart", { id: ctx?.toastId });
      toast.success(`Added ${vars.quantity} x ${meal?.title} to cart`, {
        id: ctx?.toastId,
      });
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      queryClient.invalidateQueries({ queryKey: ["meal", id] });
    },
    onError: (e: any, _v, ctx) =>
      toast.error(e?.message || "Failed to add to cart", { id: ctx?.toastId }),
  });

  const addToWishlist = useMutation({
    mutationFn: () => createWishList(id),
    onMutate: () => ({ toastId: toast.loading("Adding to wishlist") }),
    onSuccess: (result: any, _v, ctx) => {
      if (!result?.id)
        return toast.error("Already in your wishlist", { id: ctx?.toastId });
      toast.success(`Added ${meal?.title} to wishlist`, { id: ctx?.toastId });
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
    onError: (e: any, _v, ctx) =>
      toast.error(e?.message || "Failed to add to wishlist", {
        id: ctx?.toastId,
      }),
  });

  const createReview = useMutation({
    mutationFn: (p: { userId: string; comment: string; rating: number }) =>
      createMealReview(p.userId, id, p.rating, p.comment),
    onMutate: () => ({ toastId: toast.loading("Posting review") }),
    onSuccess: (result: any, _v, ctx) => {
      if (!result?.id)
        return toast.error("Failed to post review", { id: ctx?.toastId });
      toast.success("Review posted", { id: ctx?.toastId });
      queryClient.invalidateQueries({ queryKey: ["meal-reviews", id] });
      queryClient.invalidateQueries({ queryKey: ["meal", id] });
    },
    onError: (e: any, _v, ctx) =>
      toast.error(e?.message || "Failed to post review", { id: ctx?.toastId }),
  });

  // ============================================================
  // ✅ NEW — Add to Compare mutation
  // ============================================================
  const addToCompare = useMutation({
    mutationFn: () => createCompareWithCompareItem({ mealId: id }),
    onMutate: () => ({ toastId: toast.loading("Adding to compare") }),
    onSuccess: (result: any, _v, ctx) => {
      if (!result?.id) {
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

  const stock: number = meal.stock ?? 0;
  const inStock = meal.is_available && stock > 0;
  const qty = Math.min(quantity, Math.max(stock, 1));
  const { price, final, off } = getPricing(meal);
  const count = reviews.length || meal.total_reviews || 0;
  const average = reviews.length
    ? reviews.reduce((s: number, r: any) => s + Number(r.rating), 0) /
      reviews.length
    : Number(meal.avg_rating ?? 0);

  const description = cleanDescription(meal.description ?? "");
  const isHtml = /<[a-z][^>]*>/i.test(description);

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
          if (buyNow && r?.id) router.push("/cart");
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

  const handleReview = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const comment = String(new FormData(form).get("review") ?? "").trim();
    if (!user?.id) return void toast.error("Log in to write a review");
    if (!rating) return void toast.error("Choose a rating first");
    if (!comment) return void toast.error("Review can't be empty");
    createReview.mutate(
      { userId: user.id, comment, rating },
      {
        onSuccess: (r: any) => {
          if (!r?.id) return;
          form.reset();
          setRating(0);
        },
      },
    );
  };

  // ============================================================
  // ✅ NEW — Compare click handler
  //   - not in compare → add
  //   - already in compare → navigate to /compare page
  // ============================================================
  const handleCompareClick = () => {
    if (isInCompare) {
      router.push("/compare");
      return;
    }
    addToCompare.mutate();
  };

  const details = [
    ["Category", meal.category?.name],
    ["Cuisine", meal.cuisine?.name],
    ["Dietary", meal.dietery?.name],
    ["Minimum order", "৳150"],
    ["SKU", meal.sku],
  ];
  const disabled = !inStock || addToCart.isPending;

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
          <div className="min-w-0">
            <MealImageCarousel
              key={id}
              mainImage={meal.image_url}
              images={[...(meal.images ?? [])].sort(
                (a: any, b: any) => a.sort_order - b.sort_order,
              )}
              alt={meal.title}
            >
              <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap gap-2">
                {off > 0 && <Badge variant="destructive">{off}% off</Badge>}
                {meal.is_featured && <Badge>Featured</Badge>}
              </div>
            </MealImageCarousel>
          </div>

          <div className="min-w-0 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <Badge variant={inStock ? "secondary" : "destructive"}>
                  {inStock ? <CircleCheck /> : <CircleX />}
                  {inStock ? "In stock" : "Out of stock"}
                </Badge>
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
                {meal.sold_count > 0 && (
                  <span className="text-sm text-muted-foreground">
                    {meal.sold_count} sold
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-3xl font-bold text-primary">
                  {taka(final)}
                </span>
                {off > 0 && (
                  <>
                    <span className="text-lg text-muted-foreground line-through">
                      {taka(price)}
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 divide-x rounded-xl border">
              {[
                [Clock, "Delivery time", meal.delivery_time ?? "30-45 min"],
                [
                  Truck,
                  "Delivery fee",
                  meal.delivery_fee ? taka(meal.delivery_fee) : "Free",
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

                {/* ✅ Compare — now functional */}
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

            <dl>
              {details.map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b py-3 text-sm last:border-b-0"
                >
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-right font-medium">
                    {value ?? "Not listed"}
                  </dd>
                </div>
              ))}
            </dl>

            {meal.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {meal.tags.map((t: string) => (
                  <Badge key={t} variant="outline">
                    #{t}
                  </Badge>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 rounded-xl border p-4">
              <Avatar className="size-12">
                <AvatarImage src={meal.provider?.image || undefined} />
                <AvatarFallback>{initials(meal.provider?.name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-semibold">{meal.provider?.name}</p>
                <p className="break-all text-muted-foreground">
                  {meal.provider?.email}
                </p>
                {meal.provider?.phone && (
                  <p className="text-muted-foreground">{meal.provider.phone}</p>
                )}
              </div>
              <Button variant="outline" asChild>
                <Link href={`/providers/${meal.provider?.id}`} target="_blank">
                  <Store />
                  View meals
                </Link>
              </Button>
            </div>
          </div>
        </div>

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
            <div className="grid gap-10 lg:grid-cols-[2fr_3fr]">
              <form
                onSubmit={handleReview}
                className="space-y-4 self-start rounded-xl border p-5"
              >
                <h2 className="text-xl font-bold">Write a review</h2>
                <Rating
                  rating={rating}
                  editable
                  showValue
                  onRatingChange={setRating}
                />
                <Textarea
                  name="review"
                  aria-label="Your review"
                  placeholder="How was the meal?"
                />
                <Button type="submit" disabled={createReview.isPending}>
                  {createReview.isPending ? "Posting..." : "Post review"}
                </Button>
              </form>

              <div className="space-y-5">
                {reviews.length === 0 ? (
                  <p className="text-muted-foreground">
                    No reviews yet. Be the first to review.
                  </p>
                ) : (
                  <div className="flex flex-wrap items-center gap-8">
                    <div>
                      <p className="text-5xl font-bold">{average.toFixed(1)}</p>
                      <Stars rate={average} />
                    </div>
                    <div className="min-w-48 flex-1 space-y-1">
                      {[5, 4, 3, 2, 1].map((n) => {
                        const total = reviews.filter(
                          (r: any) => Math.round(Number(r.rating)) === n,
                        ).length;
                        return (
                          <div
                            key={n}
                            className="flex items-center gap-2 text-xs"
                          >
                            <span className="w-10">{n} star</span>
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full bg-yellow-500"
                                style={{
                                  width: `${(total / reviews.length) * 100}%`,
                                }}
                              />
                            </div>
                            <span className="w-6 text-right tabular-nums">
                              {total}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                {reviews.map((r: any) => (
                  <article key={r.id} className="flex gap-3 border-t pt-4">
                    <Avatar>
                      <AvatarImage src={r.user?.image || undefined} />
                      <AvatarFallback>{initials(r.user?.name)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 space-y-1">
                      <p className="font-medium">{r.user?.name}</p>
                      <Stars rate={Number(r.rating)} />
                      <p className="text-sm text-muted-foreground wrap-break-word">
                        {r.comment}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Mobile buy bar */}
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
