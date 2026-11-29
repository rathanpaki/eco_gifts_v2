// Kept free of runtime alias imports: Node's test runner loads this file directly.

/** Standard and carbon-neutral delivery transit, in business days. */
export const STANDARD_TRANSIT_DAYS = { min: 3, max: 5 } as const;

/** Adds business days (Mon–Fri) to a date. */
export function addBusinessDays(from: Date, days: number): Date {
  const date = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  let added = 0;
  while (added < days) {
    date.setDate(date.getDate() + 1);
    const weekday = date.getDay();
    if (weekday !== 0 && weekday !== 6) added += 1;
  }
  return date;
}

/**
 * Delivery window for an order placed now: the store's handling days plus
 * standard transit, counted in business days. Replaces a hard-coded date.
 */
export function deliveryWindow(now: Date, handlingDays: number) {
  return {
    earliest: addBusinessDays(now, handlingDays + STANDARD_TRANSIT_DAYS.min),
    latest: addBusinessDays(now, handlingDays + STANDARD_TRANSIT_DAYS.max),
  };
}

/** "Arrives Wed 3 – Fri 5 December" (or across months: "Fri 28 Nov – Wed 3 Dec"). */
export function formatDeliveryWindow(window: { earliest: Date; latest: Date }, locale = "en-GB"): string {
  const { earliest, latest } = window;
  const sameMonth = earliest.getMonth() === latest.getMonth();
  const start = earliest.toLocaleDateString(locale, sameMonth
    ? { weekday: "short", day: "numeric" }
    : { weekday: "short", day: "numeric", month: "short" });
  const end = latest.toLocaleDateString(locale, sameMonth
    ? { weekday: "short", day: "numeric", month: "long" }
    : { weekday: "short", day: "numeric", month: "short" });
  return `Arrives ${start} – ${end}`;
}
