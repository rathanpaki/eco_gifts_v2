"use client";

import { Check, Circle } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type RefObject } from "react";
import { CustomizerModal } from "@/components/features/customizer/figma-customizer";
import { useAddCartItem, useCartQuery, useRemoveCartItem, useUpdateCartItem } from "@/hooks/use-cart";
import { useCustomization } from "@/hooks/use-customization";
import type { SavedCustomization } from "@/types/customizer.types";
import { PersonalizeAction } from "./personalize-action";
import { PurchaseQuantity } from "./purchase-quantity";
import { formatMoney } from "@/lib/format-money";
import { useStoreSettings } from "@/hooks/use-store-settings";
import { useHydrated } from "@/hooks/use-hydrated";
import { deliveryWindow, formatDeliveryWindow, STANDARD_TRANSIT_DAYS } from "@/lib/delivery-estimate";
import type { ProductOption } from "@/types/catalog";

interface PurchasePanelProps {
  currency: string;
  imageUrl?: string;
  priceCents: number;
  productId: string;
  productName: string;
  productSlug: string;
  personalizationAvailable: boolean;
  /** Shopper choice such as Scent; only shown when the product has one. */
  option: ProductOption | null;
  signedIn: boolean;
  inStock: boolean;
  lowStock: boolean;
  stockQuantity: number;
  initialCartItemId?: string;
  initialCustomizationId?: string;
}

const reassurance = ["Circular materials", "30-day returns", "Secure checkout"];

export function PurchasePanel(props: PurchasePanelProps) {
  const add = useAddCartItem();
  const remove = useRemoveCartItem();
  const update = useUpdateCartItem();
  const cart = useCartQuery();
  const existing = useCustomization(props.initialCustomizationId);
  const [quantityOverride, setQuantity] = useState<number>();
  const [optionOverride, setOption] = useState<string>();
  const [customizing, setCustomizing] = useState(false);
  const [customization, setCustomization] = useState<SavedCustomization | null>(
    null,
  );
  const savedCustomization = customization ?? existing.data ?? null;
  const quantity = quantityOverride ?? cart.data?.items.find(
    (entry) => entry.itemId === props.initialCartItemId,
  )?.quantity ?? 1;
  const editingLine = cart.data?.items.find(
    (entry) => entry.itemId === props.initialCartItemId,
  );
  // Editing a bag line keeps its choice; otherwise start on the first value.
  const chosenOption = props.option
    ? (optionOverride ?? editingLine?.option ?? props.option.values[0])
    : undefined;
  const store = useStoreSettings();
  const hydrated = useHydrated();
  const soldOut = !props.inStock || props.stockQuantity < 1;
  const price = formatMoney(props.priceCents * quantity, props.currency);
  const busy = add.isPending || remove.isPending || update.isPending || existing.isFetching;
  const handlingDays = store.data?.handlingDays ?? 2;
  // Exact dates depend on today's date, so they appear once in the browser; the
  // server-rendered HTML shows the same window in business days.
  const deliveryText = hydrated
    ? formatDeliveryWindow(deliveryWindow(new Date(), handlingDays))
    : `Arrives in ${handlingDays + STANDARD_TRANSIT_DAYS.min}–${handlingDays + STANDARD_TRANSIT_DAYS.max} business days`;
  const bagLabel = add.isPending || remove.isPending || update.isPending
    ? "Updating bag..."
    : `${props.initialCartItemId ? "Update bag" : "Add to bag"} · ${price}`;
  const mainButton = useRef<HTMLButtonElement>(null);
  const mainButtonVisible = useInView(mainButton);

  return (
    <aside className="flex flex-col gap-3" aria-label="Purchase options">
      {!soldOut && props.option && (
        <div role="group" aria-label={`Choose a ${props.option.label.toLowerCase()}`}>
          <p className="mb-2 text-[13px] font-semibold">
            Choose a {props.option.label.toLowerCase()}
          </p>
          <div className="flex flex-wrap gap-2.5">
            {props.option.values.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={chosenOption === option}
                onClick={() => setOption(option)}
                className={`min-h-10 rounded-xl border px-3.5 text-[13px] font-medium ${
                  chosenOption === option
                    ? "border-[var(--brand)] bg-[#eef4ee] text-[var(--brand)]"
                    : "border-[var(--line)] bg-[var(--page)]"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      )}

      {!soldOut && props.personalizationAvailable && (
        <PersonalizeAction
          productSlug={props.productSlug}
          saved={Boolean(savedCustomization || props.initialCustomizationId)}
          signedIn={props.signedIn}
          onOpen={() => { if (!existing.isFetching) setCustomizing(true); }}
        />
      )}

      {soldOut ? (
        <div className="rounded-[14px] border border-[var(--line)] bg-[var(--subtle)] p-4">
          <p className="text-[13px] font-semibold">Out of stock</p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            This gift is not currently available to order.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)]">
          <PurchaseQuantity
            maximum={props.stockQuantity}
            onChange={setQuantity}
            quantity={quantity}
          />
          <button
            ref={mainButton}
            type="button"
            disabled={busy}
            onClick={() => void addToBag()}
            className="premium-action flex h-11 flex-1 items-center justify-center rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {bagLabel}
          </button>
        </div>
      )}

      {(add.isSuccess || update.isSuccess) && (
        <Link
          href="/cart"
          className="glass-soft premium-action flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold text-[var(--brand)]"
        >
          <Check aria-hidden="true" size={17} /> Added to bag · View bag
        </Link>
      )}
      {(add.error || remove.error || update.error || existing.error) && (
        <p className="text-xs text-red-700" role="alert">
          {(add.error ?? remove.error ?? update.error ?? existing.error)?.message}
        </p>
      )}

      {!soldOut && (
        <>
          <div className="rounded-[14px] border border-[var(--line)] bg-[var(--subtle)] p-4">
            <p className="text-[13px] font-semibold">
              {deliveryText}
            </p>
            <p className="mt-2 text-xs text-[var(--muted)]">
              Carbon-neutral shipping · Free over £50
            </p>
          </div>
          {/* One compact row on every screen size (previously three tall rows on phones). */}
          <div className="grid grid-cols-3 gap-2">
            {reassurance.map((label) => (
              <div
                key={label}
                className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl border border-[#b5c9b6] bg-[#eef4ee] px-1.5 py-2 text-center text-[11px] font-medium leading-tight text-[var(--brand)] sm:min-h-[42px] sm:flex-row sm:gap-2 sm:px-3 sm:text-xs"
              >
                <Circle aria-hidden="true" fill="currentColor" size={8} className="shrink-0" />
                {label}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Phones: keep the purchase action in reach once the main button scrolls away. */}
      {!soldOut && !customizing && !mainButtonVisible ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/70 bg-[rgba(250,248,243,.92)] px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 shadow-[0_-10px_30px_rgba(28,43,32,.12)] backdrop-blur-xl sm:hidden">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-[var(--muted)]">{props.productName}</p>
              <p className="text-base font-semibold">{price}</p>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => void addToBag()}
              className="premium-action flex h-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {add.isPending || remove.isPending || update.isPending
                ? "Updating..."
                : props.initialCartItemId ? "Update bag" : "Add to bag"}
            </button>
          </div>
        </div>
      ) : null}

      {customizing && (
        <CustomizerModal
          imageUrl={props.imageUrl}
          initial={savedCustomization}
          productId={props.productId}
          productName={props.productName}
          onClose={() => setCustomizing(false)}
          onApply={(saved, options) => {
            setCustomization(saved);
            if (!props.initialCartItemId) {
              const url = new URL(window.location.href);
              url.searchParams.set("customizationId", saved.id);
              window.history.replaceState(window.history.state, "", url);
            }
            setCustomizing(false);
            add.reset();
            update.reset();
            // "Add to bag" on the review step: the result shows in this panel.
            if (options?.addToBag) void addToBag(saved.id);
          }}
        />
      )}
    </aside>
  );

  async function addToBag(customizationId = savedCustomization?.id) {
    // Editing a bag line: same design and same option → just change quantity.
    const sameLine =
      props.initialCustomizationId === customizationId &&
      (editingLine?.option ?? undefined) === chosenOption;
    if (props.initialCartItemId && sameLine) {
      await update.mutateAsync({
        itemId: props.initialCartItemId,
        quantity,
      });
      return;
    }
    await add.mutateAsync({
      productId: props.productId,
      quantity,
      customizationId,
      option: chosenOption,
    });
    // A new design or option is a different bag line; drop the one being edited.
    if (props.initialCartItemId) await remove.mutateAsync(props.initialCartItemId);
  }
}

/** True while the element is on screen (defaults to true until measured). */
function useInView(ref: RefObject<HTMLElement | null>): boolean {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return visible;
}
