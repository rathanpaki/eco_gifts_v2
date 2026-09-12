"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useMemo, useState } from "react";
import { useWishlist } from "@/hooks/use-wishlist";
import { collectionState } from "@/lib/collection-state";
import type { PublicProduct } from "@/types/catalog";
import { LogoDrawLoader } from "@/components/ui/logo-draw-loader";
import { RequestError } from "@/components/ui/request-error";
import { WishlistCard } from "./wishlist-card-v2";

type SortChoice = "saved" | "price-low" | "price-high" | "name";

export function WishlistPage() {
  const wishlist = useWishlist();
  const [sort, setSort] = useState<SortChoice>("saved");
  const products = useMemo(() => sortProducts(wishlist.data ?? [], sort), [sort, wishlist.data]);
  const state = collectionState(wishlist, products.length);
  return (
    <main className="customer-content min-h-[calc(100vh-64px)] bg-[var(--page)] px-5 pb-20 pt-7 sm:min-h-[calc(100vh-72px)] sm:px-6 sm:pt-[54px]">
      <div className="mx-auto max-w-[1280px]">
        <nav className="text-xs text-[var(--muted)]" aria-label="Breadcrumb">
          <Link className="inline-flex min-h-11 items-center" href="/account">Account</Link> /{" "}
          <span aria-current="page">Wishlist</span>
        </nav>
        <div className="mt-7 flex flex-wrap items-end justify-between gap-5 sm:mt-12">
          <div>
            <h1 className="serif text-[34px] leading-none sm:text-[40px]">Saved for later</h1>
            <p className="mt-3 text-sm text-[var(--muted)]">Keep thoughtful options together until the moment feels right.</p>
          </div>
          <div className="grid w-full grid-cols-2 items-center gap-3 sm:flex sm:w-auto">
            <span role="status" className="rounded-full bg-[#eef4ee] px-4 py-3 text-xs font-semibold text-[var(--brand)]">
              {wishlist.data ? `${products.length} saved ${products.length === 1 ? "gift" : "gifts"}` : state === "loading" ? "Loading gifts…" : "Unavailable"}
            </span>
            <label className="sr-only" htmlFor="wishlist-sort">Sort saved gifts</label>
            <select id="wishlist-sort" value={sort} disabled={!products.length}
              onChange={event => setSort(event.target.value as SortChoice)}
              className="h-11 min-w-0 rounded-xl border border-[var(--line)] bg-[var(--page)] px-3 text-xs sm:px-4">
              <option value="saved">Sort: Recently saved</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="name">Name</option>
            </select>
          </div>
        </div>
        {state === "loading" ? <LogoDrawLoader className="mt-7" label="Loading your wishlist" /> : null}
        {wishlist.isError || state === "error" ? <RequestError className="mt-7"
          title="We couldn’t refresh your wishlist"
          message={wishlist.data ? "Your last loaded gifts are shown below. Try again for the latest availability." : "Try again to see your saved gifts."}
          retry={() => wishlist.refetch()} pending={wishlist.isFetching} /> : null}
        {state === "ready" ? <>
          <div className="mt-7 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {products.map(product => <WishlistCard key={product.id} product={product} />)}
          </div>
          <Link href="/shop" className="premium-secondary mt-7 min-h-11 rounded-xl px-5 text-sm font-semibold">Continue browsing gifts</Link>
        </> : null}
        {state === "empty" ? <EmptyWishlist /> : null}
      </div>
    </main>
  );
}

function EmptyWishlist() {
  return (
    <section className="glass-panel mt-7 flex flex-col items-center gap-5 rounded-2xl px-5 py-10 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-[#eef4ee] text-[var(--brand)]"><Heart size={24} aria-hidden="true" /></span>
      <h2 className="serif text-2xl">No saved gifts yet</h2>
      <p className="max-w-md text-sm leading-6 text-[var(--muted)]">Tap the heart on a gift to keep it here. You can return to it whenever you’re ready.</p>
      <Link href="/shop" className="premium-action flex min-h-12 w-full items-center justify-center rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white sm:w-auto">Explore gifts</Link>
    </section>
  );
}

function sortProducts(products: PublicProduct[], sort: SortChoice) {
  const copy = [...products];
  if (sort === "price-low") return copy.sort((a, b) => a.priceCents - b.priceCents);
  if (sort === "price-high") return copy.sort((a, b) => b.priceCents - a.priceCents);
  if (sort === "name") return copy.sort((a, b) => a.name.localeCompare(b.name));
  return copy;
}
