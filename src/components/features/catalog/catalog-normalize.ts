import type { PublicProductQuery } from "@/types/catalog";
export function normalizeCatalogQuery(query: PublicProductQuery): PublicProductQuery {
  return { ...query, sort: query.sort === "featured" ? "newest" : query.sort };
}
