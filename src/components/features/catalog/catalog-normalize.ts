import type { PublicProductQuery } from "@/types/catalog";

// Kept free of runtime alias imports: Node's test runner loads this file directly.

/**
 * "Plastic Free", "Plastic-free", "plastic free" … all name the same
 * collection. The shop treats plastic-free as a feature filter
 * (`plasticFree=true`), which the API matches against both the product flag
 * and any category with this name.
 */
export function isPlasticFreeCategory(value: string | undefined): boolean {
  return value !== undefined && value.toLowerCase().replace(/[^a-z]/g, "") === "plasticfree";
}

export function normalizeCatalogQuery(query: PublicProductQuery): PublicProductQuery {
  const normalized = { ...query, sort: query.sort === "featured" ? "newest" : query.sort };
  // Old links filtered by a "Plastic Free" category; use the feature filter.
  if (isPlasticFreeCategory(normalized.category)) {
    return { ...normalized, category: undefined, plasticFree: true };
  }
  return normalized;
}
