import { expect, test } from "@playwright/test";
import { api, customer, mutation, seedProduct } from "./emulator-setup";
import { address } from "./emulator-order-setup";

test.skip(process.env.ECO_E2E_EMULATORS !== "true", "Requires isolated Firebase demo emulators.");
const preferences = { occasions: [], cardStyle: "elegant", avoidPlasticExtras: false,
  occasionReminders: false, newCollectionUpdates: false, impactMilestones: false };

test("all saved packaging choices apply to a real checkout quote", async ({ page, context }) => {
  const owner = await customer(context);
  const productId = "ux-packaging-" + crypto.randomUUID();
  await seedProduct(productId);
  expect((await mutation(owner.client, "/cart/items", "POST", { productId, quantity: 1 })).ok()).toBe(true);
  expect((await mutation(owner.client, "/account/addresses", "POST", {
    label: "Home", fullName: address.fullName, line1: address.addressLine1, city: address.city,
    postalCode: address.postalCode, country: "United Kingdom", countryCode: "GB", phone: address.phone, primary: true,
  })).ok()).toBe(true);
  expect((await mutation(owner.client, "/account/phone/request-verification", "POST", { phone: address.phone })).ok()).toBe(true);
  expect((await mutation(owner.client, "/account/phone/verify", "POST", { phone: address.phone, code: "123456" })).ok()).toBe(true);
  for (const [packaging, label] of [["recycled-box", "Recycled Box"], ["seed-paper-wrap", "Seed Paper Wrap"], ["zero-waste-cloth", "Zero-Waste Cloth"]]) {
    expect((await mutation(owner.client, "/account/preferences", "PUT", { ...preferences, packaging })).ok()).toBe(true);
    await page.goto("/checkout");
    await expect(page.getByRole("textbox", { name: "Address", exact: true })).toHaveValue(address.addressLine1);
    await page.getByRole("button", { name: "Continue to packaging & delivery" }).click();
    await expect(page.getByRole("radio", { name: new RegExp(label) })).toHaveAttribute("aria-checked", "true");
    const manual = label === "Recycled Box" ? "Seed Paper Wrap" : "Recycled Box";
    await page.getByRole("radio", { name: new RegExp(manual) }).click();
    await expect(page.getByRole("radio", { name: new RegExp(manual) })).toHaveAttribute("aria-checked", "true");
  }
  await owner.client.dispose();
});

test("notification errors are retryable and never masquerade as an empty feed", async ({ page, context }) => {
  const owner = await customer(context);
  expect((await mutation(owner.client, "/account/preferences", "PUT", { ...preferences, packaging: "recycled-box" })).ok()).toBe(true);
  await page.route(api + "/account/notifications", route => route.fulfill({ status: 503, json: { message: "Temporarily unavailable" } }));
  await page.goto("/account/notifications");
  await expect(page.getByText("We couldn’t refresh notifications", { exact: true })).toBeVisible();
  await expect(page.getByText("You’re all caught up", { exact: true })).toHaveCount(0);
  await page.unroute(api + "/account/notifications");
  await page.getByRole("button", { name: /Try again/ }).click();
  await expect(page.getByText("You’re all caught up", { exact: true })).toBeVisible();
  await owner.client.dispose();
});

test("address editing validates, protects unsaved work and persists only after save", async ({ page, context }) => {
  const owner = await customer(context);
  await page.goto("/account/addresses");
  await page.getByRole("button", { name: /Add new address/i }).click();
  const dialog = page.getByRole("dialog", { name: "Add new address" });
  await dialog.getByRole("button", { name: "Save address", exact: true }).click();
  await expect(dialog.getByRole("textbox", { name: /^Recipient name/ })).toBeFocused();
  await dialog.getByRole("textbox", { name: /^Recipient name/ }).fill("Morgan Receiver");
  await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
  await page.getByRole("dialog", { name: "Discard your changes?" }).getByRole("button", { name: "Keep editing" }).click();
  await expect(dialog.getByRole("textbox", { name: /^Recipient name/ })).toHaveValue("Morgan Receiver");
  await dialog.getByRole("textbox", { name: /^Address line 1/ }).fill("12 Garden Street");
  await dialog.getByRole("textbox", { name: /^City/ }).fill("London");
  await dialog.getByRole("textbox", { name: /^Postcode/ }).fill("SW1A 1AA");
  await dialog.getByRole("textbox", { name: /^Phone number/ }).fill(address.phone);
  await dialog.getByRole("button", { name: "Save address", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await page.reload();
  await expect(page.getByText("12 Garden Street", { exact: false })).toBeVisible();
  const profile = await (await owner.client.get(api + "/account/profile")).json();
  expect(profile.addresses).toHaveLength(1);
  await owner.client.dispose();
});
