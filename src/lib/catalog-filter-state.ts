import type { PublicProductQuery } from "@/types/catalog";

export type ActiveCatalogFilter = {
  key: string;
  label: string;
  remove: Partial<PublicProductQuery>;
};

export const clearCatalogFilters: Partial<PublicProductQuery> = {
  search: undefined, category: undefined, occasion: undefined,
  minPriceCents: undefined, maxPriceCents: undefined,
  personalizable: undefined, plasticFree: undefined,
};

export function activeCatalogFilters(query: PublicProductQuery): ActiveCatalogFilter[] {
  const filters: ActiveCatalogFilter[] = [];
  if (query.search) filters.push({ key: "search", label: `Search: “${query.search}”`, remove: { search: undefined } });
  if (query.category) filters.push({ key: "category", label: query.category, remove: { category: undefined } });
  if (query.occasion) filters.push({ key: "occasion", label: `Occasion: ${query.occasion}`, remove: { occasion: undefined } });
  if (query.personalizable !== undefined) filters.push({
    key: "personalizable", label: query.personalizable ? "Personalizable" : "No personalization",
    remove: { personalizable: undefined },
  });
  if (query.plasticFree !== undefined) filters.push({
    key: "plasticFree", label: query.plasticFree ? "Plastic-free" : "Not marked plastic-free",
    remove: { plasticFree: undefined },
  });
  const { minPriceCents: min, maxPriceCents: max } = query;
  if (min !== undefined || max !== undefined) {
    const money = (cents: number) => new Intl.NumberFormat("en-GB", {
      style: "currency", currency: "GBP", maximumFractionDigits: cents % 100 ? 2 : 0,
    }).format(cents / 100);
    const label = min === undefined && max === 4999 ? "Under £50"
      : min === 10001 && max === undefined ? "Over £100"
      : min !== undefined && max !== undefined ? `${money(min)}–${money(max)}`
      : min !== undefined ? `${money(min)} and above` : `Up to ${money(max!)}`;
    filters.push({ key: "price", label, remove: { minPriceCents: undefined, maxPriceCents: undefined } });
  }
  return filters;
}

export function catalogResultLabel(total: number, page: number, size: number, shown: number) {
  if (!shown) return "0 gifts found";
  const start = (page - 1) * size + 1;
  return `Showing ${start}–${start + shown - 1} of ${total} ${total === 1 ? "gift" : "gifts"}`;
}
