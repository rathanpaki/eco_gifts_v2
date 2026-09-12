import type { PackagingOptionId } from "@/types/checkout";
export function preferredPackaging(value?: string): PackagingOptionId | undefined {
  if (!value) return undefined;
  if (value === "fabric-wrap" || value === "zero-waste-cloth") return "zero-waste-cloth";
  return value === "seed-paper-wrap" ? "seed-paper-wrap" : "recycled-box";
}
export function giftCollectionHref(occasion: string, plasticFree = false): string {
  const value = occasion.toLowerCase();
  const params = new URLSearchParams();
  if (value.includes("wedding")) params.set("occasion", "wedding");
  else if (value.includes("birthday")) params.set("occasion", "birthday");
  else if (value.includes("corporate")) params.set("occasion", "corporate");
  else if (/new[- ]baby/.test(value)) params.set("search", "baby");
  else if (/thank[- ]you/.test(value)) params.set("search", "thank");
  if (plasticFree) params.set("plasticFree", "true");
  return params.size ? `/shop?${params}` : "/shop";
}
