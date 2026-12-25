import { Skeleton } from "@/components/ui/skeleton";

export default function MealDetailsSkeleton() {
  return (
    <section
      className="pb-28 pt-8 lg:py-16"
      aria-busy="true"
      aria-label="Loading meal"
    >
      <div className="container mx-auto px-4">
        {/* Breadcrumb — Home / Meals / title */}
        <Skeleton className="mb-6 h-4 w-48" />

        {/* Main 2-column grid */}
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* ---------- LEFT: Image Carousel ---------- */}
          <div className="min-w-0 space-y-3">
            {/* main swiper */}
            <Skeleton className="h-60 w-full rounded-lg sm:h-75 md:h-90 lg:h-100" />
            {/* thumbs swiper */}
            <div className="grid h-14 grid-cols-4 gap-1.5 sm:h-16 sm:grid-cols-5 sm:gap-2 md:h-20 lg:grid-cols-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="rounded-md" />
              ))}
            </div>
          </div>

          {/* ---------- RIGHT: Content column ---------- */}
          <div className="min-w-0 space-y-6">
            {/* Badges row — In stock + Official */}
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>

            {/* H1 title */}
            <div className="space-y-2">
              <Skeleton className="h-9 w-3/4 lg:h-12" />
              <Skeleton className="h-9 w-1/2 lg:h-12" />
            </div>

            {/* Stars + review count + sold count */}
            <div className="flex flex-wrap items-center gap-4">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-20" />
            </div>

            {/* Price row — big price + optional strikethrough */}
            <div className="flex items-baseline gap-3">
              <Skeleton className="h-9 w-28" />
              <Skeleton className="h-6 w-20" />
            </div>

            {/* Delivery info box — 2 cols with dividers */}
            <div className="grid grid-cols-2 divide-x rounded-xl border">
              {[0, 1].map((i) => (
                <div key={i} className="flex items-center gap-3 p-4">
                  <Skeleton className="size-5 shrink-0 rounded" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
              ))}
            </div>

            {/* Quantity pill + "available" text */}
            <div className="flex items-center gap-3">
              <Skeleton className="h-11 w-32 rounded-full" />
              <Skeleton className="h-4 w-20" />
            </div>

            {/* Action buttons — Add to cart + Buy now */}
            <div className="grid gap-3 sm:grid-cols-2">
              <Skeleton className="h-11 w-full rounded-md" />
              <Skeleton className="h-11 w-full rounded-md" />
            </div>

            {/* Secondary buttons — Wishlist + Share */}
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-10 w-full rounded-md" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>

            {/* <dl> — 5 detail rows */}
            <dl>
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="flex justify-between gap-4 border-b py-3 last:border-b-0"
                >
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-28" />
                </div>
              ))}
            </dl>

            {/* Tags row */}
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-6 w-16 rounded-full" />
              ))}
            </div>

            {/* Provider box — avatar + info + view button */}
            <div className="flex flex-wrap items-center gap-3 rounded-xl border p-4">
              <Skeleton className="size-12 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-48" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-10 w-28 rounded-md" />
            </div>
          </div>
        </div>

        {/* ---------- Tabs — Description / Reviews ---------- */}
        <div className="mt-16 flex w-full flex-col gap-6">
          {/* TabsList */}
          <div className="flex gap-1">
            <Skeleton className="h-9 w-28 rounded-md" />
            <Skeleton className="h-9 w-32 rounded-md" />
          </div>

          {/* Description content */}
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="mt-6 h-5 w-40" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      </div>

      {/* Mobile buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t bg-background/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div className="space-y-1">
          <Skeleton className="h-3 w-14" />
          <Skeleton className="h-6 w-24" />
        </div>
        <Skeleton className="h-11 flex-1 rounded-md" />
      </div>
    </section>
  );
}
