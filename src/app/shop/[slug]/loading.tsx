import { StorefrontHeader } from "@/components/features/storefront/storefront-header";
import { ProductDetailSkeleton } from "@/components/features/product-detail/product-detail-skeleton";

export default function ProductDetailLoading() {
  return (
    <>
      <StorefrontHeader />
      <ProductDetailSkeleton />
    </>
  );
}
