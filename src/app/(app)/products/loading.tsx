import { Skeleton, SkeletonCards } from "@/components/ui/skeleton";

/** Mirrors the catalog layout so the skeleton and the real screen swap without a layout jump. */
export default function ProductsLoading() {
  return (
    <div className="container-page pb-14" role="status" aria-label="Loading products">
      <header className="pt-8 sm:pt-12">
        <Skeleton className="mb-4 h-3 w-32" />
        <Skeleton className="h-11 w-full max-w-xl sm:h-14" />
        <Skeleton className="mt-3 h-4 w-full max-w-lg" />
      </header>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Skeleton className="h-12 flex-1" />
        <Skeleton className="h-12 w-28" />
      </div>

      <div className="mt-5 flex flex-wrap gap-2.5">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-10 w-24" />
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <Skeleton className="hidden h-96 lg:block" />
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-28" />
          </div>
          <div className="mt-4">
            <SkeletonCards count={6} />
          </div>
        </div>
      </div>
    </div>
  );
}
