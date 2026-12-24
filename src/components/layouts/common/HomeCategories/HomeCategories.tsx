import {
  HydrationBoundary,
  QueryClient,
  dehydrate,
} from "@tanstack/react-query";
import { getAllCategory } from "@/actions/category.action";
import HomeCategoriesList from "./HomeCategoriesList";

const HomeCategories = async () => {
  const queryClient = new QueryClient();

  await queryClient.query({
    queryKey: ["categories", "home"],
    // ✅ coalesce the `| undefined` from the server action
    queryFn: async () => (await getAllCategory()) ?? { data: [] },
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HomeCategoriesList />
    </HydrationBoundary>
  );
};

export default HomeCategories;
