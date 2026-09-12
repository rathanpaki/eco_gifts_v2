"use client";

import { Heart } from "lucide-react";
import { useProductWishlist } from "@/hooks/use-product-wishlist";

export function ProductCardWishlistButton(props: {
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
      className={`product-wishlist-action absolute right-3 top-3 z-10 grid size-11 place-items-center rounded-full border border-white/80 bg-white/95 text-[var(--brand)] shadow-md transition-all focus:opacity-100 group-hover:opacity-100 max-md:opacity-100 disabled:cursor-wait ${saved ? "opacity-100" : "opacity-0"}`}
    >
      <Heart aria-hidden="true" fill={saved ? "currentColor" : "none"} size={19} />
    </button>
  );
}
