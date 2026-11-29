import { Skeleton, SkeletonRegion } from "@/components/ui/skeleton";

/** Gallery + purchase panel shapes while a product page loads. */
export function ProductDetailSkeleton() {
  return (
    <main className="customer-content bg-[var(--page)] px-5 pb-14 pt-6 sm:px-8 sm:pt-10 lg:px-[72px]">
      <SkeletonRegion label="Loading product details" className="mx-auto max-w-[1296px]">
        <Skeleton className="h-3 w-40" />
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
          <div className="flex flex-col gap-3">
            <Skeleton className="aspect-[4/3] w-full rounded-[24px]" />
            <div className="flex gap-3">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="size-[72px] rounded-xl" />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-10 w-4/5" />
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="mt-4 h-40 w-full rounded-[18px]" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>
      </SkeletonRegion>
    </main>
  );
}

/** Placeholder for the reviews panel, which loads after the product itself. */
export function ProductReviewsSkeleton() {
  return (
    <SkeletonRegion label="Loading reviews" className="mt-9">
      <Skeleton className="h-[220px] w-full rounded-[24px]" />
    </SkeletonRegion>
  );
}
