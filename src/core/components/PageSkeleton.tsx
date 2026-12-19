import { Skeleton } from "./Skeleton";

export function PageSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="flex flex-col gap-6 animate-fade-in"
    >
      <div className="space-y-3">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-10 w-72 max-w-full" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-7 w-16 rounded-control" />
        <Skeleton className="h-7 w-24 rounded-control" />
        <Skeleton className="h-7 w-20 rounded-control" />
        <Skeleton className="h-7 w-28 rounded-control" />
      </div>
      <div className="rounded-card border border-subtle bg-surface-raised p-3">
        <div className="space-y-0 divide-y divide-subtle">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="flex items-center gap-4 py-2.5">
              <Skeleton className="h-4 w-10" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
