import { expect, test } from "@playwright/test";

test("guest checkout preserves its promotion on the way to sign-in", async ({ page }) => {
  await page.goto("/checkout?promoCode=SPRING20");
  await expect(page).toHaveURL(/\/sign-in\?next=/);
  expect(new URL(page.url()).searchParams.get("next")).toBe("/checkout?promoCode=SPRING20");
});

test("shop fits the viewport and loads responsive product photos", async ({ page }) => {
  let requestedResize = false;
  page.on("request", request => {
    const url = new URL(request.url());
    if (url.pathname === "/_next/image"
      && decodeURIComponent(url.searchParams.get("url") ?? "").includes("/products/")) requestedResize = true;
  });
  await page.goto("/shop");
  await expect(page.getByRole("heading", { name: /Find a gift they|Gifts chosen with/ })).toBeVisible();
  const photo = page.locator("article.card img").first();
  await expect.poll(() => requestedResize).toBe(true);
  await photo.scrollIntoViewIfNeeded();
  await expect.poll(() => photo.evaluate(image => (image as HTMLImageElement).naturalWidth), { timeout: 30_000 }).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});

test("rapid search keeps the newest results and shows retry on failure", async ({ page, request }) => {
  const response = await request.get("http://localhost:4000/api/products?limit=1");
  expect(response.ok()).toBe(true);
  const catalog = await response.json();
  let fail = false;
  await page.route("**/api/products?*", async route => {
    const term = new URL(route.request().url()).searchParams.get("search");
    if (!term) return route.continue();
    if (fail) return route.fulfill({ status: 503, json: { message: "Unavailable" } });
    if (term === "tea") await new Promise(resolve => setTimeout(resolve, 700));
    await route.fulfill({ json: {
      ...catalog,
      items: [{ ...catalog.items[0], id: term, name: term === "tea" ? "Older result" : "Newest result" }],
    } }).catch(() => undefined); // The old browser request may have been cancelled.
  });
  await page.goto("/shop");
  await page.getByRole("button", { name: "Search gifts", exact: true }).click();
  const input = page.getByRole("textbox", { name: "Search gifts" });
  const first = page.waitForRequest(request => new URL(request.url()).searchParams.get("search") === "tea");
  await input.fill("tea");
  await first;
  await input.fill("candle");
  await expect(page.getByText("Newest result", { exact: true })).toBeVisible();
  await expect(page.getByText("Older result", { exact: true })).toHaveCount(0);
  fail = true;
  await input.fill("unavailable");
  await expect(page.getByText("Search is temporarily unavailable.", { exact: true })).toBeVisible();
  fail = false;
  await page.getByRole("button", { name: "Try search again" }).click();
  await expect(page.getByText("Newest result", { exact: true })).toBeVisible();
});

test("active filters can be removed without losing the chosen sort", async ({ page }) => {
  await page.goto("/shop?plasticFree=true&sort=price-desc");
  await page.getByRole("link", { name: "Remove filter: Plastic-free" }).click();
  await expect(page).toHaveURL(url => url.searchParams.get("sort") === "price-desc"
    && !url.searchParams.has("plasticFree"));
});
