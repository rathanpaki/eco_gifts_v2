import { expect, test, type Page } from "@playwright/test";

const runtimeErrors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  runtimeErrors.set(page, errors);
  page.on("pageerror", error => errors.push(error.message));
});
test.afterEach(async ({ page }) => {
  expect(runtimeErrors.get(page), "Navigation must not cause browser runtime errors").toEqual([]);
});

test("home remains scrollable with full animation enabled", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.route("**/api/promotions/active", route => route.fulfill({ json: [] }));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "The Art of Intentional Giving" })).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: 700, behavior: "instant" }));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Search gifts", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Search gifts" })).toBeFocused();
});

test("search closes with Escape and outside clicks", async ({ page }) => {
  await page.goto("/shop");
  const trigger = page.getByRole("button", { name: "Search gifts", exact: true });
  await trigger.click();
  const input = page.getByRole("textbox", { name: "Search gifts" });
  await expect(input).toBeFocused();
  await input.press("Escape");
  await expect(input).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.getByRole("heading", { name: /Find a gift they|Gifts chosen with/ }).click();
  await expect(input).toHaveCount(0);
});

test("mobile menu and search are exclusive and keyboard dismissible", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 568 });
  await page.goto("/shop");
  const trigger = page.getByRole("button", { name: "Open navigation", exact: true });
  const menu = page.locator("#storefront-mobile-menu");
  await trigger.click();
  await expect(menu).toBeVisible();
  await page.getByRole("button", { name: "Search gifts", exact: true }).click();
  await expect(menu).toHaveCount(0);
  await page.getByRole("textbox", { name: "Search gifts" }).press("Escape");
  await trigger.click();
  await page.keyboard.press("Tab");
  await expect(menu.getByRole("link", { name: "Home", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("promotion dialog traps focus, restores it and releases scrolling", async ({ page }) => {
  await page.route("**/api/promotions/active", route => route.fulfill({ json: [
    { id: "acceptance-offer", name: "Acceptance offer", code: "CHECK10",
      discountType: "percentage", discountValue: 10, minimumBasketCents: 0,
      endsAt: "2030-01-01T00:00:00.000Z" },
  ] }));
  await page.goto("/");
  const dialog = page.getByRole("dialog", { name: "More joy in every gift" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Close offers" }).click();
  const bubble = page.getByRole("button", { name: /Special offer.*Explore what is available/ });
  await bubble.click();
  await expect(dialog.getByRole("button", { name: "Close offers" })).toBeFocused();
  await dialog.getByRole("link", { name: "Shop this offer" }).focus();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Close offers" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(bubble).toBeFocused();
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
});

test("search suggestions fit a short mobile viewport and scroll internally", async ({ page, request }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const response = await request.get("http://localhost:4000/api/products?limit=1");
  expect(response.ok()).toBe(true);
  const catalog = await response.json();
  await page.route("**/api/products?*", route => {
    if (!new URL(route.request().url()).searchParams.has("search")) return route.continue();
    return route.fulfill({ json: { ...catalog, items: Array.from({ length: 6 }, (_, i) =>
      ({ ...catalog.items[0], id: "suggestion-" + i, name: "Suggestion " + i })) } });
  });
  await page.goto("/shop");
  await page.getByRole("button", { name: "Search gifts", exact: true }).click();
  await page.getByRole("textbox", { name: "Search gifts" }).fill("gift");
  const results = page.getByRole("link", { name: "View all search results" });
  await expect(results).toBeVisible();
  const panel = results.locator("..");
  const bounds = await panel.boundingBox();
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(568);
  await results.scrollIntoViewIfNeeded();
  await expect(results).toBeInViewport();
});

test("refreshing available offers does not reopen a dismissed modal", async ({ page }) => {
  await page.clock.install();
  const first = { id: "initial-offer", name: "Initial offer", code: "CHECK10",
    discountType: "percentage", discountValue: 10, minimumBasketCents: 0,
    endsAt: "2030-01-01T00:00:00.000Z" };
  let offers = [first];
  await page.route("**/api/promotions/active", route => route.fulfill({ json: offers }));
  await page.goto("/");
  const dialog = page.getByRole("dialog", { name: "More joy in every gift" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Close offers" }).click();
  await expect(dialog).toHaveCount(0);
  offers = [first, { ...first, id: "new-offer", name: "New offer", code: "CHECK15" }];
  await page.clock.fastForward(65_000);
  const bubble = page.getByRole("button", { name: /2 special offers.*Explore what is available/ });
  await expect(bubble).toBeVisible();
  await page.clock.fastForward(1500);
  await expect(dialog).toHaveCount(0);
  await bubble.click();
  await expect(dialog).toBeVisible();
});
