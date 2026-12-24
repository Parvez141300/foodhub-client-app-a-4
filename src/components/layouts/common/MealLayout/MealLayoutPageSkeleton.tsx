"use client";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// ------------------------------------------------------------
// Single meal card skeleton — mirrors MealCard1 structure
// ------------------------------------------------------------
function MealCardSkeleton() {
  return (
    <Card className="relative w-full pt-0">
      {/* image area (h-48 like real card) */}
      <Skeleton className="w-full h-48 rounded-t-lg rounded-b-none" />

      {/* title + stock badge */}
      <CardHeader className="flex items-center justify-between">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </CardHeader>

      {/* tags row */}
      <CardContent className="flex min-h-5 flex-wrap gap-1.5">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-5 w-14 rounded-full" />
      </CardContent>

      {/* price + view details button */}
      <CardFooter className="flex justify-between items-center">
        <Skeleton className="h-6 w-28" />
        <Skeleton className="h-9 w-24 rounded-md" />
      </CardFooter>
    </Card>
  );
}

// ------------------------------------------------------------
// Main skeleton — toolbar + 6 meal cards
// ------------------------------------------------------------
const MealLayoutPageSkeleton = () => {
  return (
    <main className="basis-full">
      {/* toolbar row — mobile filter + sort + limit selects */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
        {/* mobile filter button */}
        <div className="md:hidden">
          <Skeleton className="h-10 w-10 rounded-md" />
        </div>

        {/* sort + limit selects */}
        <div className="flex flex-wrap items-center gap-2 ml-auto">
          <Skeleton className="h-10 w-48 rounded-md" />
          <Skeleton className="h-10 w-32 rounded-md" />
        </div>
      </div>

      {/* ✅ 6 meal card skeletons */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <MealCardSkeleton key={i} />
        ))}
      </div>
    </main>
  );
};

export default MealLayoutPageSkeleton;
