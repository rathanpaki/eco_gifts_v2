"use client";

import { formatMoney } from "@/lib/format-money";
import type { CheckoutQuote } from "@/types/checkout";
import type { PaymentPresentation } from "./payment-method-panel";
import type { CheckoutStage } from "./checkout-progress";

interface CheckoutSummaryProps {
  payment: PaymentPresentation;
  quote: CheckoutQuote;
  stage: CheckoutStage;
  onRemoveDiscount?: () => void;
  pending?: boolean;
}

export function CheckoutSummary({
  payment,
  quote,
  stage,
  onRemoveDiscount,
  pending = false,
}: CheckoutSummaryProps) {
  const summaryTotal = quote.totalCents;
  return (
    <aside
      className="glass-panel min-h-[500px] rounded-[20px] p-7"
      aria-label="Order summary"
    >
      <h2 className="serif text-[26px] leading-none">Your order</h2>
      <div className="mt-[22px] space-y-[18px]">
        {quote.items.map((item) => (
          <SummaryRow
            key={item.itemId}
            label={`${item.quantity} × ${item.name}`}
            value={formatMoney(item.lineTotalCents, quote.currency)}
          />
        ))}
        {quote.personalizationCents > 0 ? (
          <SummaryRow
            label="Personalization"
            value={formatMoney(quote.personalizationCents, quote.currency)}
          />
        ) : null}
        <SummaryRow
          label="Delivery"
          value={optionPrice(quote.delivery.priceCents, quote.currency)}
        />
        <SummaryRow label="Packaging" value={optionPrice(quote.packaging.priceCents, quote.currency)} />
        {quote.ecoContribution ? (
          <SummaryRow
            label={quote.ecoContribution.cause}
            value={formatMoney(
              quote.ecoContribution.amountCents,
              quote.currency,
            )}
          />
        ) : null}
        {quote.promotionDiscount ? (
          <SummaryRow
            label={`Promotion · ${quote.promotionDiscount.code}`}
            value={`−${formatMoney(quote.promotionDiscount.amountCents, quote.currency)}`}
          />
        ) : null}
        {quote.rewardDiscount ? (
          <SummaryRow
            label={`Reward · ${quote.rewardDiscount.code}`}
            value={`−${formatMoney(quote.rewardDiscount.amountCents, quote.currency)}`}
          />
        ) : null}
      </div>
      <div className="mt-[18px] border-t border-[var(--line)] pt-[18px]">
        <div className="flex items-start justify-between gap-4 font-semibold">
          <span className="text-base">{stage === "review" ? "Total to pay" : "Current total"}</span>
          <span className="text-xl">
            {formatMoney(summaryTotal, quote.currency)}
          </span>
        </div>
      </div>
      {onRemoveDiscount && (quote.promotionDiscount || quote.rewardDiscount) ? (
        <button type="button" disabled={pending} onClick={onRemoveDiscount} className="mt-3 min-h-11 text-xs font-semibold text-[var(--brand)] underline underline-offset-4 disabled:opacity-50">Remove applied discount</button>
      ) : null}
      <p className="mt-3 text-xs leading-5 text-[var(--muted)]">Includes the delivery and packaging currently selected. Optional changes update this total before you place the order.</p>
      <SummaryNotice payment={payment} quote={quote} stage={stage} />
    </aside>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 text-[13px]">
      <span className="min-w-0 text-[var(--muted)]">{label}</span>
      <span className="shrink-0 font-medium">{value}</span>
    </div>
  );
}

function SummaryNotice({ payment, quote, stage }: CheckoutSummaryProps) {
  let title = "Your choices, clearly priced";
  let copy = "Compare price, timing, and estimated impact.";
  if (stage === "packaging") {
    title = `Estimated ${quote.impact.co2SavedKg} kg CO₂e reduction`;
    copy = `Packaging and carrier factors · Grade ${quote.impact.grade}`;
  } else if (stage === "impact") {
    title = "Your impact choices are optional";
    copy = "Your total updates only when you add a cause or reward.";
  } else if (stage === "payment" || stage === "review") {
    title =
      stage === "review"
        ? "Ready for final review"
        : "Payment details stay private";
    copy = payment.detail;
  }
  return (
    <div className="mt-[18px] rounded-xl bg-[#eef4ee] p-[14px]">
      <p className="text-[13px] font-semibold text-[var(--brand)]">{title}</p>
      <p className="mt-[6px] text-xs text-[var(--muted)]">{copy}</p>
    </div>
  );
}

function optionPrice(cents: number, currency: string) {
  return cents === 0 ? "Included" : formatMoney(cents, currency);
}
