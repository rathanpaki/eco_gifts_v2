"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { motion, useIsPresent } from "motion/react";
import { useState } from "react";
import { useCatalogSearch } from "@/hooks/use-catalog-search";
import type { PublicProduct } from "@/types/catalog";

export function StorefrontSearchPopover() {
  const present = useIsPresent();
  const [term, setTerm] = useState("");
  const { items, loading, error, retry } = useCatalogSearch(term);
  const clean = term.trim();


  return (
    <motion.div
      id="storefront-gift-search"
      aria-hidden={!present}
      inert={!present}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      className="pointer-events-none absolute inset-x-0 top-full px-5"
      exit={{ opacity: 0, scale: 0.98, y: -10 }}
      initial={{ opacity: 0, scale: 0.98, y: -12 }}
      transition={{ damping: 23, stiffness: 280, type: "spring" }}
    >
      <motion.form
        action="/shop"
        role="search"
        className="glass-panel pointer-events-auto relative mx-auto flex h-[52px] w-full max-w-[460px] items-center gap-3 rounded-[14px] px-4 md:mr-[max(20px,calc((100%_-_1280px)/2))]"
      >
        <Search aria-hidden="true" size={18} />
        <label htmlFor="header-gift-search" className="sr-only">
          Search gifts
        </label>
        <input
          id="header-gift-search"
          name="search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          autoFocus
          maxLength={80}
          placeholder="Search gifts"
          className="min-w-0 flex-1 bg-transparent text-[15px] outline-none"
        />
        <input type="hidden" name="sort" value="newest" />
        <button className="min-h-11 text-xs font-semibold text-[var(--brand)]">
          Search
        </button>
        {clean.length >= 2 ? (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel absolute inset-x-0 top-[58px] overflow-y-auto overscroll-contain rounded-2xl p-2"
            style={{ maxHeight: "max(80px, calc(var(--storefront-panel-room, 60dvh) - 70px))" }}
            role="region"
            aria-label="Gift search suggestions"
            initial={{ opacity: 0, y: -8 }}
          >
            {loading ? (
              <p className="px-3 py-4 text-sm text-[var(--muted)]">Searching…</p>
            ) : error ? (
              <div className="px-3 py-3 text-sm"><p role="alert">Search is temporarily unavailable.</p><button type="button" className="min-h-11 font-semibold text-[var(--brand)]" onClick={() => void retry()}>Try search again</button></div>
            ) : items.length ? (
              <>
                {items.map((item) => (
                  <Link
                    key={item.id}
                    href={`/shop/${item.slug}`}
                    className="flex items-center justify-between gap-4 rounded-xl px-3 py-3 hover:bg-[var(--subtle)]"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{item.name}</span>
                      <span className="text-xs text-[var(--muted)]">{item.category}</span>
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-[var(--brand)]">
                      {formatPrice(item)}
                    </span>
                  </Link>
                ))}
                <Link
                  href={`/shop?search=${encodeURIComponent(clean)}&sort=newest`}
                  className="mt-1 block rounded-xl bg-[var(--brand)] px-3 py-3 text-center text-xs font-semibold text-white"
                >
                  View all search results
                </Link>
              </>
            ) : (
              <p className="px-3 py-4 text-sm text-[var(--muted)]">No matching gifts yet.</p>
            )}
          </motion.div>
        ) : null}
      </motion.form>
    </motion.div>
  );
}

function formatPrice(product: PublicProduct) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: product.currency,
  }).format(product.priceCents / 100);
}
