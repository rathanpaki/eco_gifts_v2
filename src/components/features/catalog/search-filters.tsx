import Link from "next/link";
import { shopHref } from "./catalog-query";
import { priceFacets } from "./catalog-facets";
import { shoppableCategories } from "@/lib/plastic-free";
import type { PublicProductQuery } from "@/types/catalog";

export function SearchFilters({ query, categories }: { query: PublicProductQuery; categories: string[] }) {
  return (
    <aside className="self-start rounded-[18px] bg-[var(--subtle)] p-5 sm:p-6">
      <h2 className="serif text-[22px]">Refine results</h2>
      <div className="mt-5 grid gap-6">
        <fieldset className="grid gap-1">
          <legend className="mb-2 text-sm font-semibold">Category</legend>
          {shoppableCategories(categories).map(category => <Facet key={category} label={category}
            active={query.category === category}
            href={shopHref(query, { category: query.category === category ? undefined : category })} />)}
        </fieldset>
        <fieldset className="grid gap-1">
          <legend className="mb-2 text-sm font-semibold">Price</legend>
          {priceFacets.map(({ label, min, max }) => {
            const active = query.minPriceCents === min && query.maxPriceCents === max;
            return <Facet key={label} label={label} active={active}
              href={shopHref(query, { minPriceCents: active ? undefined : min, maxPriceCents: active ? undefined : max })} />;
          })}
        </fieldset>
        <fieldset className="grid gap-1">
          <legend className="mb-2 text-sm font-semibold">Features</legend>
          <Facet label="Personalizable" active={query.personalizable === true}
            href={shopHref(query, { personalizable: query.personalizable ? undefined : true })} />
          <Facet label="Plastic-free" active={query.plasticFree === true}
            href={shopHref(query, { plasticFree: query.plasticFree ? undefined : true })} />
        </fieldset>
        <Link className="premium-action rounded-xl border border-[var(--line)] px-4 py-3 text-center text-sm" href={shopHref(query, { category: undefined, minPriceCents: undefined, maxPriceCents: undefined, personalizable: undefined, plasticFree: undefined })}>Clear filters</Link>
      </div>
    </aside>
  );
}
function Facet({ label, href, active }: { label: string; href: string; active: boolean }) {
  return <Link href={href} aria-current={active ? "true" : undefined}
    className="flex min-h-11 items-center gap-3 rounded-lg px-2 text-sm text-[var(--brand)] transition-colors hover:bg-white/70 focus-visible:outline-2">
    <span aria-hidden="true" className={`grid size-[18px] shrink-0 place-items-center rounded border ${active ? "border-[var(--brand)] bg-[var(--brand)] text-white" : "border-[#9aaa9a]"}`}>{active ? "✓" : ""}</span>
    {label}
  </Link>;
}
