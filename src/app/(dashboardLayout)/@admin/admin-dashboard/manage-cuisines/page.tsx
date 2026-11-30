// src/app/(dashboard)/dashboard/cuisines/page.tsx
import { getAllCuisine } from "@/actions/cuisine.action";
import ManageCuisineTable from "@/components/modules/adminDashboard/ManageCuisineTable/ManageCuisineTable";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";

const ManageCuisinesPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
  const queryParamsObject = await searchParams;

  // Build queryString safely (URLSearchParams encodes special chars)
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

  // prefetchQuery (not query) — doesn't throw on SSR failure,
  // lets the client useQuery surface the error via isError
  await queryClient.query({
    queryKey: ["cuisines", queryString],
    queryFn: () => getAllCuisine(queryString),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ManageCuisineTable queryString={queryString} />
    </HydrationBoundary>
  );
};

export default ManageCuisinesPage;
