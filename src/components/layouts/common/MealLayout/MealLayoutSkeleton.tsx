"use client";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

// ---------- single meal card skeleton ----------
function MealCardSkeleton() {
  return (
    <Card className="relative w-full pt-0">
      {/* image area */}
      <Skeleton className="w-full h-48 rounded-t-lg rounded-b-none" />

      {/* title + stock badge */}
      <CardHeader className="flex items-center justify-between">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </CardHeader>

      {/* tags */}
      <CardContent className="flex min-h-5 flex-wrap gap-1.5">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-5 w-14 rounded-full" />
      </CardContent>

      {/* price + button */}
      <CardFooter className="flex justify-between items-center">
        <Skeleton className="h-6 w-28" />
        <Skeleton className="h-9 w-24 rounded-md" />
      </CardFooter>
    </Card>
  );
}

// ---------- filter sidebar skeleton ----------
function FilterSidebarSkeleton() {
  return (
    <aside className="hidden basis-1/4 md:flex md:flex-col gap-5">
      {/* categories */}
      <div className="space-y-3">
        <Skeleton className="h-6 w-40" />
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <Skeleton className="h-4 w-4 rounded" />
              <Skeleton className="h-4 w-28" />
            </div>
          ))}
        </div>
      </div>
      <Separator />

      {/* cuisines */}
      <div className="space-y-3">
        <Skeleton className="h-6 w-40" />
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <Skeleton className="h-4 w-4 rounded" />
              <Skeleton className="h-4 w-24" />
            </div>
          ))}
        </div>
      </div>
      <Separator />

      {/* dietaries */}
      <div className="space-y-3">
        <Skeleton className="h-6 w-40" />
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <Skeleton className="h-4 w-4 rounded" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      </div>
      <Separator />

      {/* price range */}
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-2 w-full rounded-full" />
        <div className="flex justify-between">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-4 w-12" />
        </div>
      </div>
      <Separator />

      {/* apply / reset buttons */}
      <div className="flex items-center gap-2">
        <Skeleton className="h-10 w-24 rounded-md" />
        <Skeleton className="h-10 w-32 rounded-md" />
      </div>
    </aside>
  );
}

// ---------- pagination skeleton ----------
function PaginationSkeleton() {
  return (
    <div className="mt-8 flex flex-col items-center gap-3">
      <div className="flex items-center gap-2">
        <Skeleton className="h-9 w-20 rounded-md" />
        <Skeleton className="h-9 w-9 rounded-md" />
        <Skeleton className="h-9 w-9 rounded-md" />
        <Skeleton className="h-9 w-9 rounded-md" />
        <Skeleton className="h-9 w-20 rounded-md" />
      </div>
      <Skeleton className="h-4 w-48" />
    </div>
  );
}

// ---------- main skeleton ----------
const MealLayoutSkeleton = () => {
  return (
    <div className="flex gap-5">
      {/* desktop filter sidebar */}
      <FilterSidebarSkeleton />

      {/* main content */}
      <main className="basis-full md:basis-3/4">
        {/* toolbar row */}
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

        {/* cards grid — 6 cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <MealCardSkeleton key={i} />
          ))}
        </div>

        {/* pagination */}
        <PaginationSkeleton />
      </main>
    </div>
  );
};

export default MealLayoutSkeleton;
