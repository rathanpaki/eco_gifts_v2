import Link from "next/link";
import { LogoDrawLoader } from "@/components/ui/logo-draw-loader";

export function CheckoutLoading() {
  return <LogoDrawLoader className="bg-[var(--page)]" label="Preparing checkout" size="page" />;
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
