// src/app/(dashboard)/dashboard/dietaries/page.tsx
import { getAllDietary } from "@/actions/dietary.action";
import ManageDietaryTable from "@/components/modules/adminDashboard/ManageDietaryTable/ManageDietaryTable";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";

const ManageDietaryPage = async ({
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

  await queryClient.prefetchQuery({
    queryKey: ["dietaries", queryString],
    queryFn: () => getAllDietary(queryString),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ManageDietaryTable queryString={queryString} />
    </HydrationBoundary>
  );
};

export default ManageDietaryPage;
