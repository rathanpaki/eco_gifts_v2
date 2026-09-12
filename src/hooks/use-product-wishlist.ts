"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAddWishlistProduct, useRemoveWishlistProduct, useWishlist } from "./use-wishlist";

export function useProductWishlist(product: {
  productId: string; productName: string; productSlug: string; signedIn: boolean;
}) {
  const router = useRouter();
  const wishlist = useWishlist(product.signedIn);
  const add = useAddWishlistProduct();
  const remove = useRemoveWishlistProduct();
  const saved = Boolean(wishlist.data?.some(item => item.id === product.productId));
  const pending = add.isPending || remove.isPending || (product.signedIn && wishlist.isPending);

  function toggle() {
    if (!product.signedIn) {
      router.push(`/sign-in?next=${encodeURIComponent(`/shop/${product.productSlug}`)}`);
      return;
    }
    if (!wishlist.data) {
      toast.error("Your saved gifts couldn’t be loaded", {
        description: "We’re trying again. Please wait a moment, then tap the heart.",
      });
      void wishlist.refetch();
      return;
    }
    add.reset();
    remove.reset();
    const feedback = {
      onSuccess: () => toast.success(saved ? "Gift removed from your wishlist" : "Gift saved to your wishlist", {
        description: product.productName,
      }),
      onError: (error: Error) => toast.error("We couldn’t update your wishlist", {
        description: error.message || "Please try again in a moment.",
      }),
    };
    if (saved) remove.mutate(product.productId, feedback);
    else add.mutate({ productId: product.productId }, feedback);
  }

  return { saved, pending, toggle };
}
