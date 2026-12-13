import { Skeleton } from "@/components/ui/skeleton";

/** Mirrors the four-up listing grid used by My Products. */
export default function MyProductsLoading() {
  return (
    <div className="container-page pb-14" role="status" aria-label="Loading your products">
      <header className="pt-8 sm:pt-12">
        <Skeleton className="mb-4 h-3 w-24" />
        <Skeleton className="h-9 w-52 sm:h-11" />
        <Skeleton className="mt-3 h-4 w-full max-w-md" />
      </header>

      <div className="mt-8">
        <Skeleton className="mb-4 h-3.5 w-20" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="card-surface p-4">
              <Skeleton className="aspect-[4/5] w-full rounded-lg" />
              <Skeleton className="mt-4 h-4 w-2/3" />
              <Skeleton className="mt-2 h-3 w-1/2" />
              <Skeleton className="mt-2 h-3 w-1/3" />
              <div className="mt-4 flex flex-wrap gap-2">
                <Skeleton className="h-9 w-16" />
                <Skeleton className="h-9 w-16" />
                <Skeleton className="h-9 w-20" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
