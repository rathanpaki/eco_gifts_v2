import { z } from "zod";
import { normalizeCatalogQuery } from "./catalog-normalize";
import type { PublicProductQuery } from "@/types/catalog";
import { productOccasionValues } from "@/types/product-occasion";

export type ShopSearchParams = Record<string, string | string[] | undefined>;

const firstString = (value: unknown) =>
  Array.isArray(value) ? value[0] : value;
const optionalText = (maximum: number) =>
  z.preprocess(
    firstString,
    z
      .string()
      .trim()
      .max(maximum)
      .transform((value) => value || undefined)
      .optional(),
  );
const optionalInteger = z.preprocess(
  firstString,
  z.coerce.number().int().nonnegative().max(100_000_000).optional(),
);
const optionalPage = z.preprocess(
  firstString,
  z.coerce.number().int().min(1).max(10_000).optional(),
);
const querySchema = z.object({
  search: optionalText(80),
  category: optionalText(80),
  occasion: z.preprocess(firstString, z.enum(productOccasionValues).optional()),
  minPriceCents: optionalInteger,
  maxPriceCents: optionalInteger,
  plasticFree: z.preprocess(firstString, z.enum(["true", "false"]).optional()),
  personalizable: z.preprocess(
    firstString,
    z.enum(["true", "false"]).optional(),
  ),
  sort: z.preprocess(
    firstString,
    z
      .enum(["featured", "newest", "price-asc", "price-desc", "name-asc"])
      .default("featured"),
  ),
  cursor: optionalText(500),
  page: optionalPage,
});

export function parseCatalogQuery(
  params: ShopSearchParams,
): PublicProductQuery {
  const result = querySchema.safeParse(params);
  if (!result.success) return { sort: "newest", page: 1, limit: 12 };
  return normalizeCatalogQuery({
    ...result.data,
    plasticFree: result.data.plasticFree === undefined ? undefined : result.data.plasticFree === "true",
    personalizable:
      result.data.personalizable === undefined
        ? undefined
        : result.data.personalizable === "true",
    page: result.data.page ?? 1,
    limit: 12,
  });
}

export function shopHref(
  current: PublicProductQuery,
  changes: Partial<PublicProductQuery>,
): string {
  const next = normalizeCatalogQuery({
    ...current,
    ...changes,
    cursor: undefined,
    page: Object.hasOwn(changes, "page") ? changes.page : 1,
  });
  const params = new URLSearchParams();
  for (const key of [
    "search",
    "category",
    "occasion",
    "sort",
    "cursor",
  ] as const) {
    const value = next[key];
    if (value) params.set(key, value);
  }
  for (const key of ["minPriceCents", "maxPriceCents"] as const) {
    const value = next[key];
    if (value !== undefined) params.set(key, String(value));
  }
  if (next.plasticFree !== undefined) params.set("plasticFree", String(next.plasticFree));
  if (next.page && next.page > 1) params.set("page", String(next.page));
  if (next.personalizable !== undefined) {
    params.set("personalizable", String(next.personalizable));
  }
  const queryString = params.toString();
  return queryString ? `/shop?${queryString}` : "/shop";
}

export { normalizeCatalogQuery } from "./catalog-normalize";
