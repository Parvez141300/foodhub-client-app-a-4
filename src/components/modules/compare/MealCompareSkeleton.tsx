import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

/**
 * Mirrors MealCompareTable's exact structure — 3 columns × 5 spec rows.
 * Matches heights, spacing, and borders so there's zero layout shift.
 */
const MealCompareSkeleton = () => {
  const SKELETON_COLS = 3;
  const SKELETON_ROWS = 5;

  return (
    <section
      className="py-12 md:py-16"
      aria-busy="true"
      aria-label="Loading compare list"
    >
      <div className="container mx-auto px-4">
        {/* heading */}
        <div className="mb-8 text-center space-y-2">
          <Skeleton className="mx-auto h-8 w-64" />
          <Skeleton className="mx-auto h-4 w-80" />
        </div>

        {/* table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b-0 hover:bg-transparent">
                <TableHead className="w-48 border-r" />

                {Array.from({ length: SKELETON_COLS }).map((_, i) => (
                  <TableHead
                    key={i}
                    className={cn(
                      "min-w-56 align-top text-center",
                      i < SKELETON_COLS - 1 && "border-r",
                    )}
                  >
                    <div className="pb-4">
                      {/* image */}
                      <Skeleton className="mx-auto size-44 rounded-lg" />

                      {/* badges */}
                      <div className="mt-2 flex h-6 items-center justify-center gap-1">
                        <Skeleton className="h-5 w-16 rounded-full" />
                        <Skeleton className="h-5 w-16 rounded-full" />
                      </div>

                      {/* title */}
                      <Skeleton className="mx-auto mt-2 h-5 w-40" />

                      {/* price */}
                      <Skeleton className="mx-auto mt-1 h-6 w-24" />

                      {/* rating */}
                      <Skeleton className="mx-auto mt-1 h-4 w-20" />

                      {/* buttons row */}
                      <div className="mt-4 flex gap-2">
                        <Skeleton className="h-8 flex-1 rounded-md" />
                        <Skeleton className="h-8 flex-1 rounded-md" />
                      </div>
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>

            <TableBody>
              {Array.from({ length: SKELETON_ROWS }).map((_, rowIdx) => (
                <TableRow key={rowIdx}>
                  <TableCell className="border-r">
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  {Array.from({ length: SKELETON_COLS }).map((_, i) => (
                    <TableCell
                      key={i}
                      className={cn(
                        "text-center",
                        i < SKELETON_COLS - 1 && "border-r",
                      )}
                    >
                      <Skeleton className="mx-auto h-4 w-20" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </section>
  );
};

export default MealCompareSkeleton;
