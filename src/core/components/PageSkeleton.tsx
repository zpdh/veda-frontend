import { Skeleton } from "./Skeleton";

export function PlayerPageSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading player profile"
      className="flex flex-col gap-6"
    >
      <div className="flex items-center gap-4">
        <Skeleton className="size-14 shrink-0 rounded-none" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-9 w-56 max-w-full" />
        </div>
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-6 w-24 rounded-none" />
        <Skeleton className="h-6 w-28 rounded-none" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Skeleton className="h-20 w-full rounded-card" />
        <Skeleton className="h-20 w-full rounded-card" />
        <Skeleton className="h-20 w-full rounded-card" />
      </div>
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Skeleton className="h-64 w-full rounded-card" />
        <Skeleton className="h-40 w-full rounded-card" />
      </div>
    </div>
  );
}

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
