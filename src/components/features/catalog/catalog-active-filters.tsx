import Link from "next/link";
import { X } from "lucide-react";
import { activeCatalogFilters, catalogResultLabel, clearCatalogFilters } from "@/lib/catalog-filter-state";
import type { PublicProductPage, PublicProductQuery } from "@/types/catalog";
import { shopHref } from "./catalog-query";

export function CatalogActiveFilters({ catalog, query }: {
  catalog: PublicProductPage; query: PublicProductQuery;
}) {
  const filters = activeCatalogFilters(query);
  return (
    <div className="mb-5 space-y-3">
      <p className="text-sm text-[var(--muted)]" role="status" aria-live="polite">
        {catalogResultLabel(catalog.totalItems, catalog.page, catalog.pageSize, catalog.items.length)}
      </p>
      {filters.length > 0 ? (
        <nav className="flex flex-wrap items-center gap-2" aria-label="Selected filters">
          {filters.map(filter => (
            <Link key={filter.key} href={`${shopHref(query, filter.remove)}#collection-products`}
              aria-label={`Remove filter: ${filter.label}`}
              className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--subtle)] px-3 text-xs font-medium text-[var(--brand)]">
              <span className="break-words [overflow-wrap:anywhere]">{filter.label}</span>
              <X size={14} aria-hidden="true" className="shrink-0" />
            </Link>
          ))}
          <Link href={`${shopHref(query, clearCatalogFilters)}#collection-products`}
            className="inline-flex min-h-11 items-center px-3 text-xs font-semibold text-[var(--brand)] underline underline-offset-4">
            Clear all filters
          </Link>
        </nav>
      ) : null}
    </div>
  );
}
