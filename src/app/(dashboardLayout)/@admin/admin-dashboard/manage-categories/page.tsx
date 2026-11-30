import { getAllCategory } from "@/actions/category.action";
import LoadingSpinner from "@/components/global/LoadingSpinner";
import ManageCategoryTable from "@/components/modules/adminDashboard/ManageCategoryTable/ManageCategoryTable";
import { CategoryTable } from "@/components/modules/dashboard/MangeCategory/CategoryTable";
import CreateCategoryInputField from "@/components/modules/dashboard/MangeCategory/CreateCategoryInputField";
import { categoryService } from "@/services/category.service";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import React, { Suspense } from "react";

const MangeCategoriesPage = async ({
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
    queryKey: ["categories", queryString],
    queryFn: () => getAllCategory(queryString),
  });
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ManageCategoryTable queryString={queryString} />
    </HydrationBoundary>
  );
};

export default MangeCategoriesPage;
