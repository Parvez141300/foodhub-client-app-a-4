import { Skeleton } from "@/components/ui/skeleton";

export default function MealReviewsSkeleton() {
  return (
    <div
      className="grid gap-8 lg:grid-cols-[minmax(280px,1fr)_2fr] lg:gap-10"
      aria-busy="true"
      aria-label="Loading reviews"
    >
      {/* Left — form skeleton */}
      <aside className="space-y-3 lg:sticky lg:top-8 lg:self-start">
        <Skeleton className="h-6 w-32" />
        <div className="space-y-4 rounded-lg border p-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-24 w-full" />
          <div className="flex justify-end">
            <Skeleton className="h-9 w-28" />
          </div>
        </div>
      </aside>

      {/* Right — header + summary + list */}
      <div className="min-w-0 space-y-8">
        {/* header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-8 w-56" />
            <Skeleton className="h-5 w-48" />
          </div>
          <Skeleton className="h-10 w-44 rounded-md" />
        </div>

        {/* rating summary */}
        <Skeleton className="h-32 w-full rounded-lg" />

        {/* reviews list */}
        <div className="space-y-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="space-y-3 border-t pt-6 first:border-t-0 first:pt-0"
            >
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <div className="flex items-center gap-3 pt-1">
                <Skeleton className="size-8 rounded-full" />
                <Skeleton className="h-4 w-40" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
