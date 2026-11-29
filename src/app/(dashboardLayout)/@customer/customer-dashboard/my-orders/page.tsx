// src/app/(dashboardLayout)/@customer/customer-dashboard/my-orders/page.tsx
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { userServices } from "@/services/user.service";
import { getUserOrders } from "@/actions/order.action";
import ManageOrderTable from "@/components/modules/dashboard/MangeOrderTable/ManageOrderTable";

const MyOrdersPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
  const session = await userServices.getSession();

  if (!session?.user?.id) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Please login to view your orders
      </div>
    );
  }

  const queryParamsObject = await searchParams;

  const queryString = Object.keys(queryParamsObject)
    .map((key) => `${key}=${queryParamsObject[key]}`)
    .join("&");

  const queryClient = new QueryClient();

  await queryClient.query({
    queryKey: ["user-orders", queryString],
    queryFn: () => getUserOrders(queryString),
  });

  return (
    <>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <ManageOrderTable queryString={queryString} />
      </HydrationBoundary>
    </>
  );
};

export default MyOrdersPage;
