import { expect, test } from "@playwright/test";
import { customer } from "./emulator-setup";
import { apiOrder } from "./emulator-order-setup";

test.skip(process.env.ECO_E2E_EMULATORS !== "true", "Captures only disposable demo accounts, never a live session.");

test("customer routes fit the viewport and provide visual review captures", async ({ page, context }, info) => {
  test.setTimeout(120_000);
  const owner = await customer(context);
  await apiOrder(owner.client);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  for (const path of ["/", "/shop", "/occasions", "/account", "/account/orders", "/account/impact",
    "/account/addresses", "/account/preferences", "/account/settings", "/account/gift-profiles", "/account/notifications"]) {
    await page.goto(path);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: /^Loading/ })).toHaveCount(0);
    await expect(page.getByRole("status", { name: "EcoGifts is loading", exact: true })).toHaveCount(0);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), path).toBe(true);
    await page.screenshot({ path: info.outputPath(path.replaceAll("/", "-") + ".png"), fullPage: true });
  }
  await context.clearCookies();
  for (const path of ["/sign-in", "/sign-up", "/forgot-password"]) {
    await page.goto(path);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.getByRole("status", { name: "EcoGifts is loading", exact: true })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), path).toBe(true);
    await page.screenshot({ path: info.outputPath(path.replaceAll("/", "-") + ".png"), fullPage: true });
  }
  expect(errors).toEqual([]);
  await owner.client.dispose();
});
