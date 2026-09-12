import { PackageOpen } from "lucide-react";
import Link from "next/link";
import { RequestError } from "@/components/ui/request-error";
import { LogoDrawLoader } from "@/components/ui/logo-draw-loader";

export function EmptyOrderHistory() {
  return (
    <section className="grid place-items-center rounded-2xl border border-[var(--line)] bg-white px-4 py-12 text-center sm:px-6 sm:py-16">
      <span className="grid size-14 place-items-center rounded-full bg-[var(--subtle)] text-[var(--brand)]">
        <PackageOpen aria-hidden="true" />
      </span>
      <h2 className="serif mt-5 text-[28px] sm:text-3xl">No orders yet</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-[var(--muted)]">
        Your confirmed EcoGifts orders will appear here after checkout.
      </p>
      <Link href="/shop" className="premium-action mt-6 inline-flex min-h-11 items-center rounded-xl bg-[var(--brand)] px-6 py-3 text-sm font-semibold text-white">
        Explore gifts
      </Link>
    </section>
  );
}

export function OrderHistoryError({ retry, pending }: { retry: () => void; pending?: boolean }) {
  return <RequestError className="mb-5" title="We couldn’t refresh your orders" message="Any orders already loaded remain below. Try again to retrieve the latest records." retry={retry} pending={pending} />;
}

export function OrderHistorySkeleton() {
  return <LogoDrawLoader label="Loading your orders" />;
}
