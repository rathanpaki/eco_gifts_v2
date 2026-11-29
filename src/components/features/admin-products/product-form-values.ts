import type {
  AdminProduct,
  ProductFormValues,
  ProductWritePayload,
} from "@/types/admin-product";
import { STORE_CURRENCY } from "@/constants/store";
import { isPlasticFreeCategory } from "@/lib/plastic-free";
import { optionChoices } from "@/lib/schemas/admin-product.schema";

export function formValues(product?: AdminProduct): ProductFormValues {
  return {
    name: product?.name ?? "",
    shortDescription: product?.shortDescription ?? "",
    description: product?.description ?? "",
    category: product?.category ?? "",
    occasions: product?.occasions ?? [],
    sku: product?.sku ?? "",
    price: product ? (product.priceCents / 100).toFixed(2) : "",
    currency: product?.currency ?? STORE_CURRENCY,
    stockQuantity: product ? String(product.stockQuantity) : "0",
    lowStockThreshold: product ? String(product.lowStockThreshold) : "5",
    ecoScore: product ? String(product.ecoScore) : "0",
    personalizationAvailable: product?.personalizationAvailable ?? false,
    plasticFree: product?.plasticFree ?? false,
    optionLabel: product?.option?.label ?? "",
    optionValues: product?.option?.values.join(", ") ?? "",
    materialsVerified: product?.ecoEvidence.materialsVerified ?? false,
    packagingVerified: product?.ecoEvidence.packagingVerified ?? false,
    contributionVerified: product?.ecoEvidence.contributionVerified ?? false,
  };
}

export function productPayload(
  values: ProductFormValues,
  status: "active" | "draft",
): ProductWritePayload {
  return {
    name: values.name,
    shortDescription: values.shortDescription,
    description: values.description,
    category: values.category,
    occasions: values.occasions,
    sku: values.sku,
    priceCents: Math.round(Number(values.price) * 100),
    currency: values.currency,
    stockQuantity: Number(values.stockQuantity),
    lowStockThreshold: Number(values.lowStockThreshold),
    ecoScore: Number(values.ecoScore),
    personalizationAvailable: values.personalizationAvailable,
    plasticFree: isPlasticFreeCategory(values.category) || values.plasticFree,
    optionLabel: values.optionLabel,
    optionValues: optionChoices(values.optionValues),
    materialsVerified: values.materialsVerified,
    packagingVerified: values.packagingVerified,
    contributionVerified: values.contributionVerified,
    status,
  };
}
