import { getAllUser } from "@/actions/user.action";
import ManageUserTable from "@/components/modules/adminDashboard/ManageUserTable/ManageUserTable";
import { userServices } from "@/services/user.service";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";

const ManageUsersPage = async ({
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
    queryKey: ["users", queryString],
    queryFn: () => getAllUser(queryString),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ManageUserTable queryString={queryString} />
    </HydrationBoundary>
  );
};

export default ManageUsersPage;