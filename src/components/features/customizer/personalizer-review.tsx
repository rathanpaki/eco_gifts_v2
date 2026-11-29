"use client";

import { useState } from "react";
import { Check, ImageIcon, PencilLine, Type } from "lucide-react";
import type { DesignSide, ImageLayer, TextLayer } from "@/types/customizer.types";

interface ReviewProps {
  productName: string;
  texts: TextLayer[];
  images: ImageLayer[];
  pending: boolean;
  /** Which action is running, to label its button. */
  busy?: "bag" | "product";
  onEdit: () => void;
  onAddToBag: () => void;
  onUseDesign: () => void;
}

const SIDES: DesignSide[] = ["front", "back"];

/** Step 3: a read-back of the saved design before it goes on the gift. */
export function PersonalizerReview(props: ReviewProps) {
  const [confirmed, setConfirmed] = useState(false);
  const disabled = props.pending || !confirmed;
  return (
    <section aria-labelledby="review-summary-title" className="rounded-3xl border border-[var(--line)] bg-[var(--page)] p-5 sm:p-6">
      <div className="flex items-center gap-2 text-[var(--brand)]">
        <Check aria-hidden="true" size={18} />
        <p className="text-xs font-semibold uppercase tracking-[0.12em]">Design saved</p>
      </div>
      <h2 id="review-summary-title" className="serif mt-3 text-2xl leading-tight">Your {props.productName}</h2>
      <p className="mt-2 text-sm leading-5 text-[var(--muted)]">Check every word and photo below. Each gift is printed to order exactly as shown.</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {SIDES.map((side) => <SideSummary key={side} side={side}
          texts={props.texts.filter((layer) => (layer.side ?? "front") === side && layer.text.trim())}
          images={props.images.filter((layer) => (layer.side ?? "front") === side).length} />)}
      </div>

      <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl bg-[var(--subtle)] p-4 text-sm leading-5">
        <input type="checkbox" checked={confirmed} disabled={props.pending}
          onChange={(event) => setConfirmed(event.target.checked)}
          className="mt-0.5 size-[18px] shrink-0 accent-[var(--brand)]" />
        <span>I&apos;ve checked the spelling, names and dates, and I&apos;m happy with how it looks.</span>
      </label>

      <div className="mt-5 grid gap-3">
        <button type="button" disabled={disabled} onClick={props.onAddToBag}
          className="premium-action h-12 rounded-xl bg-[var(--brand)] px-[22px] text-sm font-semibold text-white disabled:opacity-50">
          {props.busy === "bag" ? "Adding to bag..." : "Add to bag with this design"}
        </button>
        <button type="button" disabled={disabled} onClick={props.onUseDesign}
          className="premium-secondary h-11 rounded-xl px-[18px] text-sm font-semibold disabled:opacity-50">
          {props.busy === "product" ? "Applying..." : "Use design & return to product"}
        </button>
        <button type="button" disabled={props.pending} onClick={props.onEdit}
          className="premium-tertiary inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold">
          <PencilLine aria-hidden="true" size={15} /> Edit design
        </button>
      </div>
    </section>
  );
}

function SideSummary(props: { side: DesignSide; texts: TextLayer[]; images: number }) {
  const empty = props.texts.length === 0 && props.images === 0;
  return (
    <div className="rounded-2xl border border-[var(--line)] p-4">
      <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">{props.side}</h3>
      {empty ? <p className="mt-2 text-sm text-[var(--muted)]">Left plain</p> : (
        <ul className="mt-2 grid gap-2 text-sm">
          {props.texts.map((layer) => (
            <li key={layer.id} className="flex items-start gap-2">
              <Type aria-hidden="true" size={15} className="mt-0.5 shrink-0 text-[var(--brand)]" />
              <span className="min-w-0 break-words" style={{ fontFamily: layer.fontFamily }}>&ldquo;{layer.text.trim()}&rdquo;</span>
            </li>
          ))}
          {props.images > 0 ? (
            <li className="flex items-center gap-2">
              <ImageIcon aria-hidden="true" size={15} className="shrink-0 text-[var(--brand)]" />
              {props.images === 1 ? "1 photo" : `${props.images} photos`}
            </li>
          ) : null}
        </ul>
      )}
    </div>
  );
}
