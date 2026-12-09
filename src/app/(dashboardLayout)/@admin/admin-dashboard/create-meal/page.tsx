import { getAllCategory } from "@/actions/category.action";
import { getAllCuisine } from "@/actions/cuisine.action";
import { getAllDietary } from "@/actions/dietary.action";
import CreateMealForm from "@/components/modules/adminDashboard/CreateMealForm/CreateMealForm";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";

const CreateMealPage = async () => {
  const queryClient = new QueryClient();

  await Promise.all([
    queryClient.query({
      queryKey: ["categories", "meal-form"],
      queryFn: () => getAllCategory("?limit=100"),
    }),
    queryClient.query({
      queryKey: ["cuisines", "meal-form"],
      queryFn: () => getAllCuisine("?limit=100"),
    }),
    queryClient.query({
      queryKey: ["dieteries", "meal-form"],
      queryFn: () => getAllDietary("?limit=100"),
    }),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <CreateMealForm />
    </HydrationBoundary>
  );
};

export default CreateMealPage;
