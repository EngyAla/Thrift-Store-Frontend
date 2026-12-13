import { Skeleton } from "@/components/ui/skeleton";

/** Mirrors the filter row and evaluation list used by Prediction History. */
export default function PredictionsLoading() {
  return (
    <div className="container-page pb-14" role="status" aria-label="Loading prediction history">
      <header className="pt-8 sm:pt-12">
        <Skeleton className="mb-4 h-3 w-28" />
        <Skeleton className="h-9 w-64 sm:h-11" />
        <Skeleton className="mt-3 h-4 w-full max-w-md" />
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index}>
            <Skeleton className="mb-1.5 h-3 w-20" />
            <Skeleton className="h-12 w-full" />
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-28" />
      </div>

      <div className="mt-4">
        <div className="card-surface divide-y divide-line">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-4">
                <Skeleton className="h-16 w-14 shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </div>
              <Skeleton className="h-7 w-40" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
