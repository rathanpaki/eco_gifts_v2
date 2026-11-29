import type { Metadata } from "next";
import { Suspense } from "react";
import { StorefrontHeader } from "@/components/features/storefront/storefront-header";
import { WishlistPage } from "@/components/features/wishlist/wishlist-page-v2";
import { requireUserSession } from "@/services/server-api";
import { ContentSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Wishlist | EcoGifts",
  description: "Your saved sustainable gifts.",
};

export default function WishlistRoute() {
  // The header shows at once; the session check streams into the body.
  return (
    <>
      <StorefrontHeader />
      <Suspense
        fallback={
          <main className="shell py-8 sm:py-12">
            <ContentSkeleton label="Loading your wishlist" />
          </main>
        }
      >
        <SignedInWishlist />
      </Suspense>
    </>
  );
}

async function SignedInWishlist() {
  await requireUserSession("/wishlist");
  return <WishlistPage />;
}
