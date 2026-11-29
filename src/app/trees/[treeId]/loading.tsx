import { StorefrontHeader } from "@/components/features/storefront/storefront-header";
import { ContentSkeleton } from "@/components/ui/skeleton";

export default function TreeLoading() {
  return (
    <>
      <StorefrontHeader />
      <main className="shell py-8 sm:py-12">
        <ContentSkeleton label="Loading tree" />
      </main>
    </>
  );
}
