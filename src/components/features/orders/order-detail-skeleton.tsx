import { Skeleton, SkeletonRegion } from "@/components/ui/skeleton";

/** Order confirmation / tracking layout while the order loads. */
export function OrderDetailSkeleton({ label = "Loading your order" }: { label?: string }) {
  return (
    <main className="customer-content bg-[var(--page)] px-5 pb-14 pt-7 sm:px-8 sm:pt-11 lg:px-[72px]">
      <SkeletonRegion label={label} className="mx-auto max-w-[1100px]">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="mt-4 h-10 w-2/3 max-w-[480px]" />
        <Skeleton className="mt-3 h-4 w-1/2 max-w-[340px]" />
        <Skeleton className="mt-8 h-24 w-full rounded-[18px]" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-4">
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} className="h-28 w-full rounded-[18px]" />
            ))}
          </div>
          <Skeleton className="h-[320px] w-full rounded-[18px]" />
        </div>
      </SkeletonRegion>
    </main>
  );
}
