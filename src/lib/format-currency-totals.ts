export function currencyTotals(items: { amountCents: number; currency?: string }[]) {
  const totals = new Map<string, number>();
  for (const item of items) {
    const currency = item.currency ?? "USD";
    totals.set(currency, (totals.get(currency) ?? 0) + item.amountCents);
  }
  if (!totals.size) totals.set("GBP", 0);
  return [...totals].sort(([a], [b]) => a.localeCompare(b))
    .map(([currency, totalCents]) => ({ currency, totalCents }));
}
