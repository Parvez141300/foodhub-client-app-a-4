"use client";

import { useQuery } from "@tanstack/react-query";
import LoadingSpinner from "@/components/global/LoadingSpinner";
import NoCategoryFound from "@/components/modules/dashboard/MangeCategory/NoCategoryFound";
import HomeCategoryCard from "@/components/modules/home/HomeCategoryCard";
import { getAllCategory } from "@/actions/category.action";
import type { ICategory } from "@/types/category.type";

const HomeCategoriesList = () => {
  const {
    data: categories,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["categories", "home"],
    queryFn: async () => (await getAllCategory()) ?? { data: [] },
    staleTime: 10 * 60 * 1000, // 10 min
  });

  const list: ICategory[] = categories?.data ?? [];

  return (
    <div className="text-center space-y-5">
      <div>
        <h2 className="text-3xl font-bold mb-2">Food Categories</h2>
        <p className="text-muted-foreground">
          Explore our delicious food categories
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-10">
          <LoadingSpinner />
        </div>
      ) : isError ? (
        <p className="text-destructive py-6">Failed to load categories</p>
      ) : list.length === 0 ? (
        <NoCategoryFound />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-5">
          {list.map((category) => (
            <HomeCategoryCard key={category.id} category={category} />
          ))}
        </div>
      )}
    </div>
  );
};

export default HomeCategoriesList;
