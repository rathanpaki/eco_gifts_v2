import { expect, test } from "@playwright/test";

// Load only a locally saved test-customer session. No credentials are in source.
test.use({ storageState: process.env.ECO_E2E_CUSTOMER_STATE });
test.skip(!process.env.ECO_E2E_CUSTOMER_STATE, "Provide a disposable customer storage-state file.");

test.beforeEach(async ({ request }) => {
  const response = await request.get("http://localhost:4000/api/auth/me");
  expect(response.ok(), "The test-customer session must still be valid.").toBe(true);
  expect((await response.json()).user.role).toBe("USER");
});

test("preferences load from the API and unsaved changes do not survive reload", async ({ page }) => {
  await page.goto("/account/preferences");
  await expect(page.getByRole("heading", { name: "Gift preferences", exact: true })).toBeVisible();
  const control = page.getByRole("switch", { name: "Occasion reminders" });
  const original = await control.getAttribute("aria-checked");
  await control.click();
  await expect(page.getByText("You have unsaved changes.", { exact: true })).toBeVisible();
  await page.reload();
  await expect(control).toHaveAttribute("aria-checked", original!);
});

test("orders and impact remain within the viewport", async ({ page }) => {
  for (const path of ["/account/orders", "/account/impact"]) {
    await page.goto(path);
    await expect(page.locator("#account-content h1")).toBeVisible();
    await expect(page.getByText(/Loading your orders|Loading your impact/, { exact: true })).toHaveCount(0);
    await expect(page.getByText(/couldn’t load|couldn’t refresh/i)).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
});

test("checkout exposes all five stages for a prepared customer bag", async ({ page, request }) => {
  const cart = await request.get("http://localhost:4000/api/cart");
  expect(cart.ok()).toBe(true);
  test.skip(!(await cart.json()).totalQuantity, "Prepare a disposable customer's bag first.");
  await page.goto("/checkout");
  const progress = page.getByRole("list", { name: "Checkout progress" });
  await expect(progress).toBeVisible();
  for (const name of ["Shipping", "Packaging", "Impact", "Payment", "Review"]) {
    await expect(progress.getByText(name, { exact: true })).toBeVisible();
  }
  expect(await page.locator("form form").count()).toBe(0);
});

test("saved personalization reopens both sides without writing an order", async ({ page }) => {
  const path = process.env.ECO_E2E_DESIGN_PATH;
  test.skip(!path, "Provide /shop/slug?customizationId=... for a saved test design.");
  expect(path).toMatch(/^\/shop\/[^?]+\?customizationId=/);
  await page.goto(path!);
  await page.getByRole("button", { name: /Edit personalization/ }).click();
  const editor = page.getByRole("dialog", { name: "Every gift tells your story" });
  await expect(editor).toBeVisible();
  await editor.getByRole("button", { name: /^back$/i }).click();
  await expect(editor.getByLabel("Interactive back personalization preview")).toBeVisible();
  await editor.getByRole("button", { name: /^front$/i }).click();
  await expect(editor.getByLabel("Interactive front personalization preview")).toBeVisible();
  await editor.getByRole("button", { name: "Back to product", exact: true }).click();
  await expect(editor).toHaveCount(0);
});

test("account deletion cannot submit an incorrect confirmation and can be cancelled", async ({ page }) => {
  const deletes: string[] = [];
  page.on("request", request => { if (request.method() === "DELETE") deletes.push(request.url()); });
  await page.goto("/account/settings#data");
  await page.getByRole("button", { name: "Delete account", exact: true }).click();
  await page.getByLabel("Type DELETE to confirm").fill("KEEP");
  await expect(page.getByRole("button", { name: "Confirm and delete", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Confirm with Google", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Keep my account", exact: true }).click();
  await expect(page.getByRole("button", { name: "Delete account", exact: true })).toBeVisible();
  expect(deletes).toEqual([]);
});
