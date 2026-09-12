import assert from "node:assert/strict";
import test from "node:test";

// Opt-in only: run both local apps, then node --test test/live-ux-smoke.mjs.
// These checks read public routes only; they never create accounts or orders.
const frontend = "http://localhost:3000";
const api = "http://localhost:4000";
const next = "/checkout?promoCode=SPRING20";

test("guest checkout redirects to sign-in without dropping the promotion", async () => {
  const response = await fetch(frontend + next, { redirect: "manual" });
  assert.equal(response.status, 307);
  assert.equal(new URL(response.headers.get("location"), frontend).searchParams.get("next"), next);
});

test("auth page links preserve the checkout destination in server-rendered HTML", async () => {
  const query = "?next=" + encodeURIComponent(next);
  for (const [page, target] of [["sign-in", "sign-up"], ["sign-up", "sign-in"], ["forgot-password", "sign-in"]]) {
    const response = await fetch(frontend + "/" + page + query);
    assert.equal(response.status, 200);
    assert.ok((await response.text()).includes('href="/' + target + query + '"'), page);
  }
});

test("selected-filter labels and removal links render on the live shop", async () => {
  const response = await fetch(frontend + "/shop?plasticFree=true&sort=price-desc");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.ok(html.includes('aria-label="Remove filter: Plastic-free"'));
  assert.ok(html.includes('href="/shop?sort=price-desc#collection-products"'));
  assert.ok(html.includes("Clear all filters"));
});

test("result ranges agree with live API pagination", async () => {
  const query = "?page=2&limit=12&sort=price-asc";
  const response = await fetch(api + "/api/products" + query);
  assert.equal(response.status, 200);
  const products = await response.json();
  const htmlResponse = await fetch(frontend + "/shop?page=2&sort=price-asc");
  assert.equal(htmlResponse.status, 200);
  const html = await htmlResponse.text();
  const start = (products.page - 1) * products.pageSize + 1;
  assert.ok(html.includes(`Showing ${start}–${start + products.items.length - 1} of ${products.totalItems} gifts`));
});
