// src/app/(dashboardLayout)/@customer/customer-dashboard/my-cart/page.tsx
import { getUserCart } from "@/actions/cart.action";
import ManageCartTable from "@/components/modules/dashboard/ManageCartTable/ManageCartTable";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";

const CartPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
  const queryParamsObject = await searchParams;

  const queryString = Object.keys(queryParamsObject)
    .map((key) => `${key}=${queryParamsObject[key]}`)
    .join("&");

  const queryClient = new QueryClient();

  await queryClient.query({
    queryKey: ["user-cart", queryString],
    queryFn: () => getUserCart(queryString),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ManageCartTable queryString={queryString} />
    </HydrationBoundary>
  );
};

export default CartPage;