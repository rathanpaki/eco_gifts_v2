import { expect, test } from "@playwright/test";
import { cardFixture, deferred, enterCard, mockCheckout, toPayment } from "./checkout-fixtures";

test.use({ storageState: process.env.ECO_E2E_CUSTOMER_STATE });
test.skip(!process.env.ECO_E2E_CUSTOMER_STATE, "Provide a disposable customer session.");

test("unsaved card reaches review without sending or retaining card numbers", async ({ page }) => {
  const state = await mockCheckout(page);
  await page.goto("/checkout");
  await expect(page.getByText("Phone number verified", { exact: true })).toBeVisible();
  await toPayment(page);
  await page.getByRole("button", { name: "Add a new card" }).click();
  await page.getByRole("button", { name: "Use this card and continue" }).click();
  await expect(page.getByRole("textbox", { name: "Name on card", exact: false })).toBeFocused();
  await page.getByRole("button", { name: /Back to payment methods/ }).click();
  await enterCard(page);
  await page.getByLabel("Security code", { exact: false }).press("Enter");
  await expect(page.getByRole("heading", { name: "Review before you place the order" })).toBeVisible();
  await page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Payment", exact: true }) }).getByRole("button", { name: "Edit" }).click();
  await expect(page.getByRole("radio", { name: /Visa.*4242/ })).toHaveAttribute("aria-checked", "true");
  expect(await page.locator("form form").count()).toBe(0);
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]).includes("4242424242424242"))).toBe(false);
  expect(state.writes).toEqual([]);
  expect(state.errors).toEqual([]);
});

test("saving card metadata is single-flight and recovers from failure", async ({ page }) => {
  const gate = deferred();
  let calls = 0;
  let saved = false;
  const state = await mockCheckout(page, {
    cards: async () => saved ? [cardFixture] : [],
    write: async route => {
      expect(new URL(route.request().url()).pathname).toBe("/api/account/payment-methods");
      calls += 1;
      if (calls === 1) {
        await gate.promise;
        return route.fulfill({ status: 503, json: { message: "Your card could not be saved. Please try again." } });
      }
      saved = true;
      return route.fulfill({ json: cardFixture });
    },
  });
  await page.goto("/checkout");
  await expect(page.getByText("Phone number verified", { exact: true })).toBeVisible();
  await toPayment(page);
  await enterCard(page);
  await page.getByRole("checkbox", { name: /Save my card/ }).check();
  const security = page.getByLabel("Security code", { exact: false });
  await security.press("Enter");
  await expect.poll(() => calls).toBe(1);
  await expect(security).toBeDisabled();
  await expect(page.getByRole("button", { name: /Back to payment methods/ })).toBeDisabled();
  // A second event must not start a second request while the first is pending.
  await security.dispatchEvent("keydown", { key: "Enter", bubbles: true });
  gate.release();
  await expect(page.getByText("Your card could not be saved. Please try again.", { exact: true })).toBeVisible();
  expect(calls).toBe(1);
  await expect(security).toBeEnabled();
  await page.getByRole("button", { name: "Use this card and continue" }).click();
  await expect(page.getByRole("heading", { name: "Review before you place the order" })).toBeVisible();
  expect(calls).toBe(2);
  for (const { body } of state.writes) {
    expect(Object.keys(body).sort()).toEqual(["brand", "cardholderName", "expiryMonth", "expiryYear", "lastFour", "primary"]);
    expect(body.lastFour).toBe("4242");
    expect(JSON.stringify(body)).not.toContain("4242424242424242");
  }
  expect(state.errors).toEqual([]);
});

test("pending order locks editing and a failed retry retains its idempotency key", async ({ page }) => {
  const gate = deferred();
  let calls = 0;
  const state = await mockCheckout(page, { write: async route => {
    expect(new URL(route.request().url()).pathname).toBe("/api/checkout/orders");
    calls += 1;
    if (calls === 1) await gate.promise;
    return route.fulfill({ status: 503, json: { message: "Order could not be placed. Please try again." } });
  } });
  await page.goto("/checkout");
  await expect(page.getByText("Phone number verified", { exact: true })).toBeVisible();
  await toPayment(page);
  await page.getByRole("button", { name: "Continue with pay on delivery" }).click();
  await page.getByRole("checkbox", { name: /I confirm the personalization/ }).check();
  await page.getByRole("button", { name: /Place order/ }).click();
  await expect.poll(() => calls).toBe(1);
  await expect(page.getByRole("list", { name: "Checkout progress" }).getByRole("button").first()).toBeDisabled();
  await expect(page.getByRole("button", { name: "Edit", exact: true }).first()).toBeDisabled();
  await page.locator("form").dispatchEvent("submit");
  gate.release();
  await expect(page.getByText("Order could not be placed. Please try again.", { exact: true })).toBeVisible();
  expect(calls).toBe(1);
  await page.getByRole("button", { name: /Place order/ }).click();
  await expect.poll(() => calls).toBe(2);
  expect(state.writes[0].body.idempotencyKey).toBe(state.writes[1].body.idempotencyKey);
  expect(state.errors).toEqual([]);
});
