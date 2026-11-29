import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { Skeleton, SkeletonRegion } from "@/components/ui/skeleton";

export function EmptyCart() {
  return (
    <section className="mx-auto grid max-w-xl place-items-center px-5 py-24 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-[#eef4ee] text-[var(--brand)]"><ShoppingBag aria-hidden="true" /></span>
      <h1 className="serif mt-5 text-4xl">Your bag is ready for something thoughtful</h1>
      <p className="mt-3 text-sm leading-6 text-[var(--muted)]">Browse the live collection and add a gift when you find the right one.</p>
      <Link href="/shop" className="premium-action mt-6 inline-flex min-h-11 items-center rounded-xl bg-[var(--brand)] px-6 py-3 text-sm font-semibold text-white">Explore gifts</Link>
    </section>
  );
}

export function CartUnavailable({ retry }: { retry: () => void }) {
  return (
    <section className="mx-auto max-w-xl px-5 py-24 text-center" role="alert">
      <h1 className="serif text-4xl">Your bag could not be loaded</h1>
      <p className="mt-3 text-sm text-[var(--muted)]">The cart service is temporarily unavailable. Your saved cart has not been changed.</p>
      <button type="button" onClick={retry} className="premium-secondary mt-6 min-h-11 rounded-xl px-6 py-3 text-sm font-semibold">Try again</button>
    </section>
  );
}

/** Bag layout (items + summary) while the cart loads; the header stays live. */
export function CartSkeleton() {
  return (
    <main className="customer-content bg-[var(--page)] px-5 pb-14 pt-7 sm:px-8 sm:pt-11 lg:px-[72px]">
      <SkeletonRegion label="Loading your bag" className="mx-auto max-w-[1296px]">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="mt-4 h-10 w-2/3 max-w-[460px]" />
        <Skeleton className="mt-6 h-16 w-full rounded-[14px]" />
        <div className="mt-6 grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_390px] lg:gap-10">
          <div className="space-y-4">
            {[0, 1].map((index) => (
              <Skeleton key={index} className="h-[156px] w-full rounded-[18px]" />
            ))}
          </div>
          <Skeleton className="h-[420px] w-full rounded-[20px]" />
        </div>
      </SkeletonRegion>
    </main>
  );
}
