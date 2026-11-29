import Link from "next/link";
import { Skeleton, SkeletonRegion } from "@/components/ui/skeleton";
import { CheckoutHeader } from "./checkout-header";

/** Checkout header stays visible; steps, form and summary show placeholders. */
export function CheckoutLoading() {
  return (
    <>
      <CheckoutHeader />
      <main className="min-h-[calc(100vh-64px)] bg-[var(--page)] px-5 pb-16 pt-4 sm:min-h-[calc(100vh-76px)] sm:px-6 sm:pt-9">
        <SkeletonRegion label="Preparing checkout" className="mx-auto max-w-[1200px]">
          <div className="flex gap-3">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-9 flex-1 rounded-full" />
            ))}
          </div>
          <div className="mt-5 grid gap-7 sm:mt-8 sm:gap-10 lg:grid-cols-[minmax(0,680px)_minmax(340px,420px)] lg:gap-14">
            <div className="flex flex-col gap-4">
              <Skeleton className="h-9 w-2/3" />
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-14 w-full rounded-xl" />
              ))}
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
            <Skeleton className="h-[460px] w-full rounded-[20px]" />
          </div>
        </SkeletonRegion>
      </main>
    </>
  );
}

export function CheckoutUnavailable({ message, retry, onRemoveDiscount }: {
  message: string; retry: () => void; onRemoveDiscount?: () => void;
}) {
  return <main className="grid min-h-[60vh] place-items-center bg-[var(--page)] px-5">
    <section className="glass-panel max-w-md rounded-2xl p-7 text-center">
      <h1 className="serif text-2xl">We couldn’t prepare checkout</h1>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]" role="alert">{message}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={retry} className="premium-action min-h-11 rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white">Try again</button>
        <Link href="/cart" className="premium-secondary min-h-11 rounded-xl px-4 py-2 text-sm font-semibold">Review bag</Link>
      </div>
      {onRemoveDiscount ? <button type="button" onClick={onRemoveDiscount}
        className="premium-tertiary mt-3 min-h-11 rounded-xl px-4 text-sm font-semibold">Continue without the selected discount</button> : null}
    </section>
  </main>;
}
