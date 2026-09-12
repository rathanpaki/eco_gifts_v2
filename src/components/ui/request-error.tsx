"use client";

import { RefreshCw } from "lucide-react";

export function RequestError({ title, message, retry, pending = false, className = "" }: {
  title: string;
  message?: string;
  retry: () => unknown;
  pending?: boolean;
  className?: string;
}) {
  return (
    <section className={`glass-panel rounded-2xl border p-5 sm:p-6 ${className}`}>
      <div role="alert">
        <h2 className="serif text-2xl">{title}</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--muted)]">
          {message ?? "Please try again. We couldn’t retrieve the latest information."}
        </p>
      </div>
      <button type="button" disabled={pending} onClick={() => void retry()}
        className="premium-action mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--brand)] px-5 py-2 text-sm font-semibold text-[var(--brand)] disabled:opacity-60">
        <RefreshCw size={16} aria-hidden="true" />
        {pending ? "Trying again…" : "Try again"}
      </button>
    </section>
  );
}
