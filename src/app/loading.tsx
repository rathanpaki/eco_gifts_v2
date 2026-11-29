import { StorefrontHeader } from "@/components/features/storefront/storefront-header";
import { ContentSkeleton } from "@/components/ui/skeleton";

// Fallback for storefront routes without their own loading UI: the real header
// appears at once and only the page body shows placeholders.
export default function Loading() {
  return (
    <>
      <StorefrontHeader />
      <main className="shell py-8 sm:py-12">
        <ContentSkeleton label="Loading page" />
      </main>
    </>
  );
}
