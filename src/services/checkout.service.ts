"use client";

import {
  checkoutQuoteSchema,
  orderSchema,
} from "@/lib/schemas/checkout.schema";
import {
  apiMutation,
  apiResponseMessage,
  clientApiBaseUrl,
} from "@/services/client-api";
import type {
  CheckoutQuote,
  DeliveryOptionId,
  Order,
  PackagingOptionId,
  PlaceOrderInput,
} from "@/types/checkout";
import type { ContributionCause } from "@/types/contribution.types";
import type { PromotionDiscount } from "@/types/promotions";
import { promotionDiscountSchema } from "@/lib/schemas/promotions.schema";
import { z } from "zod";

export interface QuoteSelection {
  packagingId?: PackagingOptionId;
  deliveryId?: DeliveryOptionId;
  contributionCause?: ContributionCause;
  contributionAmountCents?: number;
  voucherId?: string;
  promoCode?: string;
}

export async function getCheckoutQuote(
  selection: QuoteSelection,
): Promise<CheckoutQuote> {
  const query = new URLSearchParams();
  if (selection.packagingId) query.set("packagingId", selection.packagingId);
  if (selection.deliveryId) query.set("deliveryId", selection.deliveryId);
  if (selection.contributionCause) {
    query.set("contributionCause", selection.contributionCause);
  }
  if (selection.contributionAmountCents) {
    query.set(
      "contributionAmountCents",
      String(selection.contributionAmountCents),
    );
  }
  if (selection.voucherId) query.set("voucherId", selection.voucherId);
  if (selection.promoCode) query.set("promoCode", selection.promoCode);
  const suffix = query.size ? `?${query.toString()}` : "";
  const response = await fetch(
    `${clientApiBaseUrl}/api/checkout/quote${suffix}`,
    { cache: "no-store", credentials: "include" },
  );
  if (!response.ok) {
    const message = await apiResponseMessage(response);
    throw new Error(
      response.status === 400 &&
        message === "The cart is not ready for checkout."
        ? "Your bag is empty or its products are no longer available. Review your bag before checkout."
        : message,
    );
  }
  return checkoutQuoteSchema.parse(await response.json());
}

const promotionPreviewSchema = z.object({
  promotionDiscount: promotionDiscountSchema.nullable(),
});

/** Checks a promo code against the current bag; works for guests too. */
export async function previewPromotion(code: string): Promise<PromotionDiscount | null> {
  const query = new URLSearchParams({ code });
  const response = await fetch(
    `${clientApiBaseUrl}/api/checkout/promotion-preview?${query.toString()}`,
    { cache: "no-store", credentials: "include" },
  );
  if (!response.ok) throw new Error(await apiResponseMessage(response));
  return promotionPreviewSchema.parse(await response.json()).promotionDiscount;
}

export async function placeOrder(input: PlaceOrderInput): Promise<Order> {
  const response = await apiMutation("/checkout/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return orderSchema.parse(await response.json());
}
