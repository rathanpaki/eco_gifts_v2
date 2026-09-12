"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { catalogSearchOptions } from "@/lib/catalog-search-options";
import { searchPublicProducts } from "@/services/catalog-search.service";

export function useCatalogSearch(term: string) {
  const clean = term.trim();
  const [debounced, setDebounced] = useState(clean);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(clean), 220);
    return () => window.clearTimeout(timer);
  }, [clean]);
  const ready = clean.length >= 2 && clean === debounced;
  const query = useQuery({
    ...catalogSearchOptions(clean, searchPublicProducts),
    enabled: ready,
  });
  return {
    items: ready ? query.data ?? [] : [],
    loading: clean.length >= 2 && (!ready || query.isFetching),
    error: ready ? query.error : null,
    retry: query.refetch,
  };
}
