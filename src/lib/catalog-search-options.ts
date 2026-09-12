import type { PublicProduct } from "@/types/catalog";

type SearchLoader = (term: string, signal?: AbortSignal) => Promise<PublicProduct[]>;

export function catalogSearchOptions(term: string, load: SearchLoader) {
  const search = term.trim();
  return {
    queryKey: ["catalog-search", search] as const,
    queryFn: ({ signal }: { signal: AbortSignal }) => load(search, signal),
    staleTime: 15_000,
    gcTime: 120_000,
    retry: false,
  };
}
