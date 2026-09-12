"use client";

import Link from "next/link";
import { toast } from "sonner";
import { ArrowRight, Check } from "lucide-react";
import { useAddCartItem } from "@/hooks/use-cart";

export function ProductCardCartButton({ productId, productName, disabled }: {
  productId: string; productName: string; disabled: boolean;
}) {
  const add = useAddCartItem();
  if (add.isSuccess) return (
    <Link href="/cart" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--brand)]">
      <Check size={14} aria-hidden="true" />View bag
    </Link>
  );

  return (
    <button
      type="button"
      disabled={disabled || add.isPending}
      onClick={() => add.mutate({ productId, quantity: 1 }, {
        onSuccess: () => toast.success(`${productName} added to your bag`),
        onError: error => toast.error("We couldn’t add this gift", { description: error.message }),
      })}
      className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap text-sm font-semibold text-[var(--brand)] disabled:cursor-not-allowed disabled:opacity-50"
      aria-label={disabled ? `${productName} is out of stock` : `Add ${productName} to bag`}
      aria-busy={add.isPending}
    >
      {disabled ? "Out of stock" : add.isPending ? "Adding…" : "Add to bag"}
      {!disabled && <ArrowRight aria-hidden="true" size={14} />}
    </button>
  );
}
