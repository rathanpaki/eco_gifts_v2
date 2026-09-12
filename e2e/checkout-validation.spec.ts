import { expect, test } from "@playwright/test";
import { mockCheckout, profileFixture, quoteFixture, testPhone, toPayment } from "./checkout-fixtures";

test.use({ storageState: process.env.ECO_E2E_CUSTOMER_STATE });
test.skip(!process.env.ECO_E2E_CUSTOMER_STATE, "Provide a disposable customer session.");

test("shipping focuses missing fields and blocks a different unverified phone", async ({ page }) => {
  const state = await mockCheckout(page, { profile: async () => ({ ...profileFixture, addresses: [] }) });
  await page.goto("/checkout");
  const next = page.getByRole("button", { name: "Continue to packaging & delivery" });
  await next.click();
  const name = page.getByRole("textbox", { name: "Full name", exact: false });
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await name.fill("Checkout Tester");
  await page.getByRole("textbox", { name: "Address", exact: false }).fill("10 Test Street");
  await page.getByRole("textbox", { name: "City", exact: false }).fill("London");
  await page.getByRole("textbox", { name: "Postcode", exact: false }).fill("SW1A 1AA");
  const phone = page.getByRole("textbox", { name: "Phone number", exact: false });
  await phone.fill("+447700900001");
  await next.click();
  await expect(page.getByText("Verify this phone number before continuing.", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Choose packaging and delivery" })).toHaveCount(0);
  await phone.fill(testPhone);
  await next.click();
  await expect(page.getByRole("heading", { name: "Choose packaging and delivery" })).toBeVisible();
  expect(state.writes).toEqual([]);
  expect(state.errors).toEqual([]);
});

test("an expired promotion can be removed to recover checkout", async ({ page }) => {
  const state = await mockCheckout(page);
  await page.route("**/api/checkout/quote**", route => {
    const invalid = new URL(route.request().url()).searchParams.has("promoCode");
    return route.fulfill(invalid ? { status: 400, json: { message: "This promotion has expired." } } : { json: quoteFixture });
  });
  await page.goto("/checkout?promoCode=EXPIRED-TEST");
  await expect(page.getByText("This promotion has expired.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Continue without the selected discount" }).click();
  await expect(page.getByRole("heading", { name: "Where should we send it?" })).toBeVisible();
  expect(state.writes).toEqual([]);
  expect(state.errors).toEqual([]);
});

test("a total refreshed after reconnect requires a new review confirmation", async ({ page }) => {
  await page.clock.install();
  const state = await mockCheckout(page);
  let total = 3500;
  await page.route("**/api/checkout/quote**", route => route.fulfill({ json: { ...quoteFixture, totalCents: total } }));
  await page.goto("/checkout");
  await expect(page.getByText("Phone number verified", { exact: true })).toBeVisible();
  await toPayment(page);
  await page.getByRole("button", { name: "Continue with pay on delivery" }).click();
  const confirmation = page.getByRole("checkbox", { name: /I confirm the personalization/ });
  await confirmation.check();
  total = 4000;
  await page.clock.fastForward(31_000);
  await page.evaluate(() => {
    window.dispatchEvent(new Event("offline"));
    window.dispatchEvent(new Event("online"));
  });
  await expect(page.getByRole("button", { name: "Place order · £40.00" })).toBeDisabled();
  await expect(confirmation).not.toBeChecked();
  expect(state.writes).toEqual([]);
  expect(state.errors).toEqual([]);
});
