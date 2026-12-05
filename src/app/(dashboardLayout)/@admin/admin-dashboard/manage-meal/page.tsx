import { getAllOrQueryUserMeal } from "@/actions/meal.action";
import ManageMealTable from "@/components/modules/adminDashboard/ManageMealTable/ManageMealTable";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";

const ManageMealsPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
  const queryParamsObject = await searchParams;

  const queryString = new URLSearchParams(
    Object.entries(queryParamsObject).reduce<Record<string, string>>(
      (acc, [key, value]) => {
        if (typeof value === "string") acc[key] = value;
        return acc;
      },
      {},
    ),
  ).toString();

  const queryClient = new QueryClient();

  await queryClient.query({
    queryKey: ["user-meals", queryString],
    queryFn: () => getAllOrQueryUserMeal(queryString),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ManageMealTable queryString={queryString} />
    </HydrationBoundary>
  );
};

export default ManageMealsPage;