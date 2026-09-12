import { expect, test } from "@playwright/test";

for (const width of [320, 375, 390, 768, 1440]) {
  test("public routes fit a " + width + "px viewport", async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    // Promotion behavior has its own tests; keep it from covering this width check.
    await page.route("**/api/promotions/active", route => route.fulfill({ json: [] }));
    for (const path of ["/", "/shop", "/occasions", "/sign-in", "/sign-up", "/forgot-password"]) {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await expect(page.locator("main h1:visible").first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        path + " must not scroll horizontally at " + width + "px").toBe(true);
      expect(await page.locator("form form").count(), path + " must not nest forms").toBe(0);
    }
  });
}
