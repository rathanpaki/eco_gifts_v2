import { expect, test } from "@playwright/test";
import { cardFixture, deferred, mockCheckout, profileFixture, toPayment } from "./checkout-fixtures";

test.use({ storageState: process.env.ECO_E2E_CUSTOMER_STATE });
test.skip(!process.env.ECO_E2E_CUSTOMER_STATE, "Provide a disposable customer session.");

test("late saved addresses do not overwrite a recipient already being typed", async ({ page }) => {
  const gate = deferred();
  const state = await mockCheckout(page, { profile: async () => { await gate.promise; return profileFixture; } });
  await page.goto("/checkout");
  const name = page.getByRole("textbox", { name: "Full name", exact: true });
  await name.fill("Typed recipient");
  gate.release();
  await expect(page.getByRole("button", { name: /Test address Primary/ })).toBeVisible();
  await expect(name).toHaveValue("Typed recipient");
  expect(state.writes).toEqual([]);
  expect(state.errors).toEqual([]);
});

test("late saved cards do not override an explicit pay-on-delivery choice", async ({ page }) => {
  const gate = deferred();
  const state = await mockCheckout(page, { cards: async () => { await gate.promise; return [cardFixture]; } });
  await page.goto("/checkout");
  await expect(page.getByText("Phone number verified", { exact: true })).toBeVisible();
  await toPayment(page);
  const payment = page.getByRole("radio", { name: /Pay on delivery/ });
  await payment.click();
  gate.release();
  await expect(page.getByRole("radio", { name: /Visa.*4242/ })).toBeVisible();
  await expect(payment).toHaveAttribute("aria-checked", "true");
  expect(state.writes).toEqual([]);
  expect(state.errors).toEqual([]);
});

test("checkout focuses the new stage and offers a working Back action", async ({ page }) => {
  const state = await mockCheckout(page);
  await page.goto("/checkout");
  await expect(page.getByText("Phone number verified", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Continue to packaging & delivery" }).click();
  await expect(page.getByRole("heading", { name: "Choose packaging and delivery" })).toBeFocused();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Full name", exact: true })).toHaveValue("Checkout Tester");
  expect(await page.locator("form form").count()).toBe(0);
  expect(state.writes).toEqual([]);
  expect(state.errors).toEqual([]);
});

test("editing reviewed details requires confirmation again", async ({ page }) => {
  const state = await mockCheckout(page);
  await page.goto("/checkout");
  await expect(page.getByText("Phone number verified", { exact: true })).toBeVisible();
  await toPayment(page);
  await page.getByRole("button", { name: "Continue with pay on delivery" }).click();
  const confirmation = page.getByRole("checkbox", { name: /I confirm the personalization/ });
  await confirmation.check();
  await page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Shipping to", exact: true }) }).getByRole("button", { name: "Edit" }).click();
  await page.getByRole("textbox", { name: "Full name", exact: true }).fill("Updated recipient");
  await toPayment(page);
  await page.getByRole("button", { name: "Continue with pay on delivery" }).click();
  await expect(confirmation).not.toBeChecked();
  await expect(page.getByRole("button", { name: /Place order/ })).toBeDisabled();
  expect(state.writes).toEqual([]);
  expect(state.errors).toEqual([]);
});
