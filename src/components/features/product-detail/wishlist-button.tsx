"use client";

import { Heart } from "lucide-react";
import { useProductWishlist } from "@/hooks/use-product-wishlist";

export function WishlistButton(props: {
  productId: string;
  productName: string;
  productSlug: string;
  signedIn: boolean;
}) {
  const { saved, pending, toggle } = useProductWishlist(props);
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={saved}
      aria-busy={pending}
      aria-label={`${saved ? "Remove" : "Add"} ${props.productName} ${saved ? "from" : "to"} your wishlist`}
      className="absolute right-4 top-4 grid size-11 place-items-center rounded-full border border-[var(--line)] bg-[var(--page)] text-[var(--brand)] shadow-[0_4px_12px_rgba(0,0,0,.1)] transition-transform hover:scale-105 disabled:cursor-wait disabled:opacity-60"
    >
      <Heart aria-hidden="true" fill={saved ? "currentColor" : "none"} size={21} />
    </button>
  );
}
