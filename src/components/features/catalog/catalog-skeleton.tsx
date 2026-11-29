import { StorefrontHeader } from "@/components/features/storefront/storefront-header";
import { ProductGridSkeleton, Skeleton, SkeletonRegion } from "@/components/ui/skeleton";

/** Shop body while products load: intro, filter bar and a grid of card shapes. */
export function CatalogBodySkeleton() {
  return (
    <div className="flex flex-col gap-9">
      <SkeletonRegion label="Loading collection" className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_500px] lg:items-center">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-11 w-4/5 max-w-[520px]" />
          <Skeleton className="h-4 w-3/5 max-w-[420px]" />
        </div>
        <Skeleton className="hidden h-[260px] w-full rounded-[24px] lg:block" />
      </SkeletonRegion>
      <div className="flex flex-wrap gap-3" aria-hidden="true">
        {["w-24", "w-28", "w-32", "w-28"].map((width, index) => (
          <Skeleton key={index} className={`h-11 ${width} rounded-full`} />
        ))}
      </div>
      <ProductGridSkeleton />
    </div>
  );
}

/** Route-level fallback for instant navigation: the real header plus the body. */
export function CatalogSkeleton() {
  return (
    <>
      <StorefrontHeader />
      <div className="catalog-page">
        <main className="shell py-8 sm:py-12">
          <CatalogBodySkeleton />
        </main>
      </div>
    </>
  );
}
