import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";

import { getMealById } from "@/actions/meal.action";
import { getMealReview } from "@/actions/review.action";
import { getCurrentUser } from "@/actions/user.action";
import MealDetails from "@/components/modules/meals/MealDetails";

const MealDetailsPage = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = await params;
  const queryClient = new QueryClient();
  const ignore = () => {};

  await Promise.all([
    queryClient
      .query({
        queryKey: ["meal", id],
        queryFn: () => getMealById(id),
      })
      .catch(ignore),
    queryClient
      .query({
        queryKey: ["meal-reviews", id],
        // ✅ backend now returns { data, pagination } — read `.data`
        queryFn: async () => (await getMealReview(id))?.data ?? [],
      })
      .catch(ignore),
    queryClient
      .query({
        queryKey: ["current-user"],
        queryFn: async () => (await getCurrentUser())?.user ?? null,
      })
      .catch(ignore),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <MealDetails id={id} />
    </HydrationBoundary>
  );
};

export default MealDetailsPage;