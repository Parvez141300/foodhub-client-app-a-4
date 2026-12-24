"use client";

import { getMealById } from "@/actions/meal.action";
import LoadingSpinner from "@/components/global/LoadingSpinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  ShoppingCart,
  Heart,
  Share2,
  Phone,
  Mail,
  Store,
  Clock,
  CheckCircle,
  XCircle,
  Star,
  Truck,
  StarIcon,
} from "lucide-react";
import Link from "next/link";
import { useState, use } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getCurrentUser } from "@/actions/user.action";
import { Roles } from "@/constants/roles";
import { createCartWithCartItem } from "@/actions/cart.action";
import { createWishList } from "@/actions/wishlist.action";
import { createMealReview, getMealReview } from "@/actions/review.action";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Rating } from "@/components/reui/rating";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import MealImageCarousel from "@/components/modules/meals/MealImageCarousel";

export default function MealDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const queryClient = useQueryClient();

  const [quantity, setQuantity] = useState(1);
  const [productRating, setProductRating] = useState(0);

  // ============================================================
  // QUERIES
  // ============================================================

  const { data: userData } = useQuery({
    queryKey: ["current-user"],
    queryFn: async () => {
      const session = await getCurrentUser();
      return session?.user ?? null;
    },
    staleTime: 5 * 60 * 1000,
  });

  const {
    data: meal,
    isLoading: mealLoading,
    isError: mealError,
  } = useQuery({
    queryKey: ["meal", id],
    queryFn: () => getMealById(id),
    enabled: !!id,
    staleTime: 60 * 1000,
  });

  const { data: reviews } = useQuery({
    queryKey: ["meal-reviews", id],
    queryFn: async () => {
      const res = await getMealReview(id);
      return res?.reviews ?? [];
    },
    enabled: !!id,
  });

  const maxStock = meal?.stock ?? 0;

  // ============================================================
  // MUTATIONS
  // ============================================================

  const addToCartMutation = useMutation({
    mutationFn: async (payload: {
      userId: string;
      mealId: string;
      quantity: number;
    }) => createCartWithCartItem(payload),
    onMutate: () => {
      const toastId = toast.loading("Adding to cart");
      return { toastId };
    },
    onSuccess: (result, vars, ctx) => {
      if (result?.id) {
        toast.success(`Added ${vars.quantity} x ${meal?.title} to cart`, {
          id: ctx?.toastId,
        });
        queryClient.invalidateQueries({ queryKey: ["cart"] });
        queryClient.invalidateQueries({ queryKey: ["meal", id] });
      } else {
        toast.error("Failed to add to cart", { id: ctx?.toastId });
      }
    },
    onError: (error: any, _vars, ctx) => {
      toast.error(error?.message || "Failed to add to cart", {
        id: ctx?.toastId,
      });
    },
  });

  const addToWishlistMutation = useMutation({
    mutationFn: async (payload: { userId: string; mealId: string }) =>
      await createWishList(payload.mealId),
    onMutate: () => {
      const toastId = toast.loading("Adding to wish list");
      return { toastId };
    },
    onSuccess: (result, _vars, ctx) => {
      if (result?.id) {
        toast.success(`Added ${meal?.title} to wish list`, {
          id: ctx?.toastId,
        });
        queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      } else {
        toast.error("This wish list already in Wish List", {
          id: ctx?.toastId,
        });
      }
    },
    onError: (error: any, _vars, ctx) => {
      toast.error(error?.message || "Failed to add to wish list", {
        id: ctx?.toastId,
      });
    },
  });

  const createReviewMutation = useMutation({
    mutationFn: async (payload: {
      userId: string;
      mealId: string;
      rating: number;
      comment: string;
    }) =>
      createMealReview(
        payload.userId,
        payload.mealId,
        payload.rating,
        payload.comment,
      ),
    onMutate: () => {
      const toastId = toast.loading("Creating a Review");
      return { toastId };
    },
    onSuccess: (result, _vars, ctx) => {
      if (result?.id) {
        toast.success("Successfully Created Review", { id: ctx?.toastId });
        queryClient.invalidateQueries({ queryKey: ["meal-reviews", id] });
        queryClient.invalidateQueries({ queryKey: ["meal", id] });
      } else {
        toast.error("Failed to create review", { id: ctx?.toastId });
      }
    },
    onError: (error: any, _vars, ctx) => {
      toast.error(error?.message || "Failed to create review", {
        id: ctx?.toastId,
      });
    },
  });

  // ============================================================
  // HANDLERS
  // ============================================================

  const handleAddToCart = () => {
    if (!userData) {
      return toast.error("User Need to login to add to cart");
    }
    if (userData.role !== Roles.CUSTOMER) {
      return toast.error("Only Customer user can add to cart");
    }
    if (quantity > maxStock) {
      return toast.error(
        "Can not add this much of quantity to cart which exceed the limit of the meal stock",
      );
    }
    addToCartMutation.mutate({
      userId: userData.id,
      mealId: id,
      quantity,
    });
  };

  const handleAddToWishlist = () => {
    if (!userData) {
      return toast.error("User Need to login to add to wish list");
    }
    if (userData.role !== Roles.CUSTOMER) {
      return toast.error("Only Customer user can add to wish list");
    }
    addToWishlistMutation.mutate({ userId: userData.id, mealId: id });
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied to clipboard!");
  };

  const handleRatingChange = (rating: number) => {
    setProductRating(rating);
    toast.success(`Rated ${rating} out of 5`, {
      description: `Rated ${rating} out of 5`,
    });
  };

  const handleReview = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const userComment = (
      form.elements.namedItem("review") as HTMLTextAreaElement
    )?.value;

    if (!userData?.id) {
      return toast.error("User need to login first to give review");
    }
    if (!productRating) {
      return toast.error("You haven't rated yet");
    }
    if (!userComment?.trim()) {
      return toast.error("Review can't be empty");
    }

    createReviewMutation.mutate(
      {
        userId: userData.id,
        mealId: id,
        rating: productRating,
        comment: userComment,
      },
      {
        onSuccess: () => {
          form.reset();
          setProductRating(0);
        },
      },
    );
  };

  // ============================================================
  // GUARDS
  // ============================================================

  const cartLoading = addToCartMutation.isPending;
  const wishListLoading = addToWishlistMutation.isPending;

  if (mealLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (mealError || !meal) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <Card className="p-6 sm:p-8 text-center max-w-md">
          <h2 className="text-xl sm:text-2xl font-bold mb-2">Meal Not Found</h2>
          <p className="text-sm sm:text-base text-muted-foreground mb-4">
            The meal you're looking for doesn't exist.
          </p>
          <Button asChild>
            <Link href="/meals">Browse Meals</Link>
          </Button>
        </Card>
      </div>
    );
  }

  const getProviderPhone = () => {
    if (meal?.provider?.phone) return meal.provider.phone;
    return (
      <span className="text-muted-foreground italic">
        Haven't added phone number
      </span>
    );
  };

  const getProviderImage = () => meal?.provider?.image ?? null;

  const getProviderNameInitials = () =>
    meal?.provider?.name
      ?.split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  return (
    <div className="min-h-screen bg-linear-to-b from-background to-secondary/5">
      {/* ✅ Responsive container padding */}
      <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        {/* Breadcrumb — smaller on mobile, wraps if needed */}
        <div className="text-xs sm:text-sm text-muted-foreground mb-4 sm:mb-6 flex flex-wrap items-center gap-x-1">
          <Link href="/" className="hover:text-primary">
            Home
          </Link>
          <span className="mx-1 sm:mx-2">/</span>
          <Link href="/meals" className="hover:text-primary">
            Meals
          </Link>
          <span className="mx-1 sm:mx-2">/</span>
          <span className="text-foreground font-medium truncate max-w-[60%] sm:max-w-none">
            {meal?.title}
          </span>
        </div>

        {/* ✅ Responsive grid gap */}
        <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6 min-w-0">
            {/* Image Carousel */}
            <Card className="overflow-hidden border-2">
              <MealImageCarousel
                mainImage={meal?.image_url}
                images={meal?.images ?? []}
                alt={meal?.title}
              >
                <div className="absolute top-2 right-2 sm:top-4 sm:right-4 z-10">
                  {meal?.is_available ? (
                    <Badge className="bg-green-500 hover:bg-green-600 text-white px-2 sm:px-3 py-0.5 sm:py-1 text-xs sm:text-sm">
                      <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1 inline" />{" "}
                      Available
                    </Badge>
                  ) : (
                    <Badge
                      variant="destructive"
                      className="px-2 sm:px-3 py-0.5 sm:py-1 text-xs sm:text-sm"
                    >
                      <XCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1 inline" />{" "}
                      Out of Stock
                    </Badge>
                  )}
                </div>
                {meal?.is_featured && (
                  <div className="absolute top-2 left-2 sm:top-4 sm:left-4 z-10">
                    <Badge className="bg-yellow-500 hover:bg-yellow-600 text-white px-2 sm:px-3 py-0.5 sm:py-1 text-xs sm:text-sm">
                      <Star className="w-3 h-3 sm:w-4 sm:h-4 mr-1 inline" />{" "}
                      Featured
                    </Badge>
                  </div>
                )}
              </MealImageCarousel>
            </Card>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
              <Button
                onClick={handleAddToCart}
                disabled={!meal?.is_available || cartLoading}
                className="w-full"
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                {cartLoading ? "Adding to Cart..." : "Add to Cart"}
              </Button>
              <Button
                onClick={handleAddToWishlist}
                disabled={wishListLoading}
                variant="outline"
                className="w-full"
              >
                <Heart className="w-4 h-4 mr-2" />
                {wishListLoading ? "Adding to Wishlist..." : "Wishlist"}
              </Button>
              <Button
                onClick={handleShare}
                variant="outline"
                className="w-full"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
            </div>

            {/* ✅ Quantity Selector — stacks on mobile */}
            <Card>
              <CardContent className="p-3 sm:p-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <span className="font-medium text-sm sm:text-base">
                      Quantity:
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1}
                        className="h-8 w-8 sm:h-9 sm:w-9"
                      >
                        -
                      </Button>
                      <span className="w-10 sm:w-12 text-center font-bold">
                        {quantity}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setQuantity(quantity + 1)}
                        disabled={quantity >= maxStock}
                        className="h-8 w-8 sm:h-9 sm:w-9"
                      >
                        +
                      </Button>
                    </div>
                  </div>
                  <span className="text-xs sm:text-sm text-muted-foreground">
                    {maxStock} available
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs defaultValue="description" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="description" className="text-xs sm:text-sm">
                  Description
                </TabsTrigger>
                <TabsTrigger value="details" className="text-xs sm:text-sm">
                  Details
                </TabsTrigger>
                <TabsTrigger value="reviews" className="text-xs sm:text-sm">
                  Reviews
                </TabsTrigger>
              </TabsList>

              <TabsContent value="description" className="mt-4">
                <Card>
                  <CardContent className="p-4 sm:p-6">
                    {/* ✅ break-words prevents wide HTML from overflowing on mobile */}
                    <div
                      className="text-muted-foreground prose prose-sm max-w-none dark:prose-invert wrap-break-word overflow-x-auto"
                      dangerouslySetInnerHTML={{ __html: meal?.description }}
                    />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="details" className="mt-4">
                <Card>
                  <CardContent className="p-4 sm:p-6">
                    {/* ✅ 1 col on mobile, 2 on sm+ */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">
                          Category
                        </p>
                        <p className="font-medium capitalize text-sm sm:text-base">
                          {meal?.category?.name}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">
                          Cuisine
                        </p>
                        <p className="font-medium capitalize text-sm sm:text-base">
                          {meal?.cuisine?.name}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">
                          Dietary
                        </p>
                        <p className="font-medium capitalize text-sm sm:text-base">
                          {meal?.dietery?.name}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">
                          Stock
                        </p>
                        <p className="font-medium text-sm sm:text-base">
                          {maxStock} units
                        </p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">
                          Created
                        </p>
                        <p className="font-medium text-sm sm:text-base">
                          {new Date(meal?.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">
                          Last Updated
                        </p>
                        <p className="font-medium text-sm sm:text-base">
                          {new Date(meal?.updated_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="reviews" className="mt-4">
                <Card>
                  <CardHeader className="p-4 sm:p-6">
                    <CardTitle className="text-lg sm:text-xl">Review</CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
                    {reviews?.length > 0 ? (
                      <div className="space-y-3">
                        {reviews.map((review: any) => (
                          <ItemGroup key={review?.id} className="w-full">
                            <Item variant="outline">
                              <ItemMedia>
                                <Avatar className="h-9 w-9 sm:h-10 sm:w-10">
                                  <AvatarImage
                                    src={review?.user?.image}
                                    className="grayscale"
                                  />
                                  <AvatarFallback>
                                    {review?.user?.name}
                                  </AvatarFallback>
                                </Avatar>
                              </ItemMedia>
                              {/* ✅ min-w-0 lets flex child shrink */}
                              <ItemContent className="gap-1 min-w-0">
                                <ItemTitle className="text-sm sm:text-base truncate">
                                  {review?.user?.name}
                                </ItemTitle>
                                {/* ✅ truncate long emails */}
                                <ItemTitle className="text-xs sm:text-sm text-muted-foreground truncate">
                                  {review?.user?.email}
                                </ItemTitle>
                                <ItemTitle className="text-xs sm:text-sm">
                                  {review?.rating}{" "}
                                  <StarIcon className="w-3 inline" />
                                </ItemTitle>
                                <ItemDescription className="text-xs sm:text-sm wrap-break-word">
                                  {review?.comment}
                                </ItemDescription>
                              </ItemContent>
                            </Item>
                          </ItemGroup>
                        ))}
                      </div>
                    ) : (
                      <div className="py-6 text-center text-muted-foreground text-sm sm:text-base">
                        No reviews yet. Be the first to review!
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="p-4 sm:p-6 pt-0 sm:pt-0">
                    <FieldGroup className="w-full">
                      <Field>
                        <FieldLabel className="text-sm sm:text-base">
                          Rating
                        </FieldLabel>
                        <div className="space-y-4 sm:space-y-8">
                          <Rating
                            rating={productRating}
                            editable={true}
                            onRatingChange={handleRatingChange}
                            showValue={true}
                          />
                        </div>
                      </Field>
                      <Field>
                        <FieldLabel
                          htmlFor="block-end-textarea"
                          className="text-sm sm:text-base"
                        >
                          Your Review
                        </FieldLabel>
                        <form onSubmit={handleReview}>
                          <InputGroup>
                            <InputGroupTextarea
                              id="block-end-textarea"
                              name="review"
                              placeholder="Write a review..."
                            />
                            <InputGroupAddon align="block-end">
                              <InputGroupButton
                                variant="default"
                                size="sm"
                                className="ml-auto"
                                type="submit"
                                disabled={createReviewMutation.isPending}
                              >
                                {createReviewMutation.isPending
                                  ? "Posting..."
                                  : "Post"}
                              </InputGroupButton>
                            </InputGroupAddon>
                          </InputGroup>
                        </form>
                      </Field>
                    </FieldGroup>
                  </CardFooter>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column */}
          <div className="space-y-4 sm:space-y-6 min-w-0">
            <Card>
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="text-2xl sm:text-3xl wrap-break-word">
                  {meal?.title}
                </CardTitle>
                {/* ✅ flex-wrap so badges don't overflow on narrow phones */}
                <CardDescription className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-2">
                  <Badge
                    variant="secondary"
                    className="capitalize text-xs sm:text-sm"
                  >
                    {meal?.category?.name}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="capitalize text-xs sm:text-sm"
                  >
                    {meal?.cuisine?.name}
                  </Badge>
                  <Badge
                    variant="secondary"
                    className="capitalize text-xs sm:text-sm"
                  >
                    {meal?.dietery?.name}
                  </Badge>
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
                {/* ✅ Responsive price size */}
                <div className="text-3xl sm:text-4xl font-bold text-primary mb-4">
                  ৳{meal?.price}
                  <span className="text-sm sm:text-lg font-normal text-muted-foreground ml-2">
                    per item
                  </span>
                </div>
                <Separator className="my-4" />
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground shrink-0" />
                    <span className="text-xs sm:text-sm">
                      Estimated delivery: {meal?.delivery_time ?? "30-45 min"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-muted-foreground shrink-0" />
                    <span className="text-xs sm:text-sm">
                      {meal?.delivery_fee
                        ? `Delivery fee ৳${meal.delivery_fee}`
                        : "Free delivery"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <Store className="w-4 h-4 sm:w-5 sm:h-5" />
                  Provider Information
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0 space-y-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 sm:h-12 sm:w-12 shrink-0">
                    <AvatarImage src={getProviderImage() || ""} />
                    <AvatarFallback>{getProviderNameInitials()}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm sm:text-base truncate">
                      {meal?.provider?.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground capitalize truncate">
                      Role: {meal?.provider?.role?.toLowerCase()}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-medium">Email</p>
                      {/* ✅ break-all prevents long emails from overflowing */}
                      <p className="text-xs sm:text-sm text-muted-foreground break-all">
                        {meal?.provider?.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-medium">Phone</p>
                      <div className="text-xs sm:text-sm text-muted-foreground">
                        {getProviderPhone()}
                      </div>
                    </div>
                  </div>

                  {/* ✅ flex-wrap on badges */}
                  <div className="flex flex-wrap items-start gap-2">
                    <Badge
                      variant={
                        meal?.provider?.emailVerified ? "default" : "secondary"
                      }
                      className="text-xs sm:text-sm"
                    >
                      {meal?.provider?.emailVerified
                        ? "Email Verified"
                        : "Email Not Verified"}
                    </Badge>
                    <Badge
                      variant={
                        meal?.provider?.is_active === "ACTIVE"
                          ? "default"
                          : "destructive"
                      }
                      className="text-xs sm:text-sm"
                    >
                      {meal?.provider?.is_active}
                    </Badge>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="p-4 sm:p-6 pt-0 sm:pt-0">
                <Button variant="outline" className="w-full" asChild>
                  <Link href={`/providers/${meal?.provider?.id}`}>
                    <Store className="w-4 h-4 mr-2" />
                    <span className="truncate">
                      View All Meals from {meal?.provider?.name}
                    </span>
                  </Link>
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <Truck className="w-4 h-4 sm:w-5 sm:h-5" />
                  Delivery Information
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0 space-y-3">
                <div className="flex justify-between text-sm sm:text-base">
                  <span className="text-muted-foreground">Minimum Order</span>
                  <span className="font-medium">৳150</span>
                </div>
                <div className="flex justify-between text-sm sm:text-base">
                  <span className="text-muted-foreground">Estimated Time</span>
                  <span className="font-medium">
                    {meal?.delivery_time ?? "30-45 min"}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-base sm:text-lg">
                  <span>Total</span>
                  <span>৳{meal?.price * quantity}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <section className="mt-8 sm:mt-12">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">
            You Might Also Like
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <Card className="p-6 sm:p-8 text-center text-muted-foreground text-sm sm:text-base">
              More meals coming soon...
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
}
