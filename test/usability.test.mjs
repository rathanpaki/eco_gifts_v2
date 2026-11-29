import assert from "node:assert/strict";
import test from "node:test";
import { currencyTotals } from "../src/lib/format-currency-totals.ts";
import { preferredPackaging, giftCollectionHref } from "../src/lib/gift-preference-defaults.ts";
import { normalizeCatalogQuery } from "../src/components/features/catalog/catalog-normalize.ts";
import { customizationDesign } from "../src/lib/customization-design.ts";

function formatCurrencyTotals(items) {
  return currencyTotals(items).map(({ currency, totalCents }) =>
    new Intl.NumberFormat("en", { style: "currency", currency }).format(totalCents / 100)).join(" / ");
}

test("GBP and historical dollars never become a combined monetary total", () => {
  assert.equal(formatCurrencyTotals([{ amountCents: 3200, currency: "GBP" },
    { amountCents: 500, currency: "USD" }]), "£32.00 / $5.00");
  assert.equal(formatCurrencyTotals([]), "£0.00");
  assert.equal(formatCurrencyTotals([{ amountCents: 500 }]), "$5.00");
});
test("saved packaging preferences choose actual checkout options", () => {
  assert.equal(preferredPackaging("fabric-wrap"), "zero-waste-cloth");
  assert.equal(preferredPackaging("seed-paper-wrap"), "seed-paper-wrap");
  assert.equal(preferredPackaging(), undefined);
});
test("gift profile and preference links apply occasion and plastic-free filters", () => {
  assert.equal(giftCollectionHref("Wedding", true), "/shop?occasion=wedding&plasticFree=true");
  assert.equal(giftCollectionHref("Birthday"), "/shop?occasion=birthday");
  assert.equal(giftCollectionHref("Graduation"), "/shop");
  assert.equal(giftCollectionHref("new-baby"), "/shop?search=baby");
  assert.equal(giftCollectionHref("thank-you"), "/shop?search=thank");
});
test("sorting preserves every active filter", () => {
  const input = { search: "soy", category: "Home", occasion: "wedding",
    plasticFree: true, personalizable: true, maxPriceCents: 4999, sort: "name-asc" };
  assert.deepEqual(normalizeCatalogQuery(input), input);
});
test("back-side text remains in the saved design alongside the front", () => {
  const text = { text: "Hello", x: 20, y: 20, fontSize: 24,
    fontFamily: "Inter", color: "#334455", rotation: 0 };
  const result = customizationDesign([text, { ...text, text: "From us", side: "back" }], []);
  assert.equal(result.textLayers[0].side, undefined);
  assert.equal(result.textLayers[1].side, "back");
});

test("old Plastic Free category links become the plastic-free feature filter", () => {
  for (const category of ["Plastic Free", "Plastic-free", "plastic free"]) {
    const query = normalizeCatalogQuery({ category, sort: "newest", page: 1, limit: 12 });
    assert.equal(query.category, undefined, category);
    assert.equal(query.plasticFree, true, category);
  }
  assert.equal(normalizeCatalogQuery({ category: "Wellbeing", sort: "newest", page: 1, limit: 12 }).category, "Wellbeing");
});
