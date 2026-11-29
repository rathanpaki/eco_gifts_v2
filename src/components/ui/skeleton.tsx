import type { ReactNode } from "react";

/** One shimmering placeholder block. Purely visual: hidden from assistive tech. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`skeleton ${className}`} />;
}

/**
 * Announces a loading region once (instead of every placeholder block) and
 * keeps the surrounding page interactive while this part streams in.
 */
export function SkeletonRegion({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/** Matches ProductCard's footprint so the grid does not jump when cards arrive. */
export function ProductCardSkeleton() {
  return (
    <div className="card flex min-h-[337px] w-[282px] shrink-0 flex-col gap-3 p-4 sm:w-auto">
      <Skeleton className="h-[190px] w-full" />
      <Skeleton className="h-3 w-1/3" />
      <Skeleton className="h-5 w-4/5" />
      <Skeleton className="h-3 w-3/5" />
      <div className="mt-auto flex items-center justify-between gap-3">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-9 w-24 rounded-xl" />
      </div>
    </div>
  );
}

/** Same responsive layout as ProductGrid. */
export function ProductGridSkeleton({
  count = 8,
  columns = 4,
  label = "Loading gifts",
}: {
  count?: number;
  columns?: 3 | 4;
  label?: string;
}) {
  const layout =
    columns === 3
      ? "sm:grid-cols-2 lg:grid-cols-3"
      : "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
  return (
    <SkeletonRegion label={label}>
      <div className={`-mx-5 flex gap-3 overflow-hidden px-5 pb-3 sm:mx-0 sm:grid sm:gap-5 sm:px-0 ${layout}`}>
        {Array.from({ length: count }, (_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    </SkeletonRegion>
  );
}

/** Generic content placeholder: a heading and a few rows of panels. */
export function ContentSkeleton({
  label = "Loading",
  rows = 3,
}: {
  label?: string;
  rows?: number;
}) {
  return (
    <SkeletonRegion label={label} className="flex flex-col gap-5">
      <Skeleton className="h-3 w-28" />
      <Skeleton className="h-9 w-2/3 max-w-[420px]" />
      <Skeleton className="h-4 w-1/2 max-w-[320px]" />
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-28 w-full rounded-[18px]" />
      ))}
    </SkeletonRegion>
  );
}
