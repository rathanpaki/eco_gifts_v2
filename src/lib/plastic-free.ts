import { isPlasticFreeCategory } from "@/components/features/catalog/catalog-normalize";

export { isPlasticFreeCategory };

/** Category facets without the plastic-free spelling, which has its own filter. */
export function shoppableCategories(categories: string[]): string[] {
  return [...new Set(categories)].filter((category) => !isPlasticFreeCategory(category)).sort();
}
