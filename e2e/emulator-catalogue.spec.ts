import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { api, customer, mutation } from "./emulator-setup";

test.skip(process.env.ECO_E2E_EMULATORS !== "true", "Requires isolated Firebase demo emulators.");

test("admin product changes immediately affect public combined filters", async ({ page }) => {
  const admin = await customer(undefined, "ADMIN");
  const name = "Filter test " + crypto.randomUUID().slice(0, 8);
  const values = { name, sku: ("UX-" + crypto.randomUUID()).toUpperCase(), shortDescription: "A filter acceptance gift",
    description: "A local test of admin-managed product flags.", category: "Artisan Home", occasions: ["wedding"],
    priceCents: 3200, currency: "GBP", stockQuantity: 10, lowStockThreshold: 2, status: "active",
    personalizationAvailable: true, plasticFree: false, ecoScore: 90,
    materialsVerified: true, packagingVerified: true, contributionVerified: true };
  const created = await mutation(admin.client, "/admin/products", "POST", { ...values, status: "draft" });
  expect(created.ok(), await created.text()).toBe(true);
  const product = await created.json();
  const { csrfToken } = await (await admin.client.get(api + "/auth/csrf")).json();
  const image = await admin.client.post(api + `/admin/products/${product.id}/images`, {
    headers: { Origin: "http://localhost:3000", "X-CSRF-Token": csrfToken },
    multipart: { alt: "Test candle", image: { name: "candle.jpg", mimeType: "image/jpeg", buffer: await readFile("public/images/candle.jpeg") } },
  });
  expect(image.ok(), await image.text()).toBe(true);
  expect((await mutation(admin.client, "/admin/products/" + product.id, "PUT", values)).ok()).toBe(true);
  const url = api + "/products?plasticFree=true&personalizable=true&occasion=wedding&category=Artisan%20Home&maxPriceCents=5000&limit=50";
  const ids = async () => {
    const response = await admin.client.get(url);
    expect(response.ok(), await response.text()).toBe(true);
    return (await response.json()).items.map((item: { id: string }) => item.id);
  };
  expect(await ids()).not.toContain(product.id);
  expect((await mutation(admin.client, "/admin/products/" + product.id, "PUT", { ...values, plasticFree: true })).ok()).toBe(true);
  expect(await ids()).toContain(product.id);
  await page.goto("/shop?plasticFree=true&personalizable=true&occasion=wedding&category=Artisan%20Home");
  await expect(page.getByRole("link", { name, exact: true })).toBeVisible();
  expect((await mutation(admin.client, "/admin/products/" + product.id, "PUT", { ...values, plasticFree: true, personalizationAvailable: false })).ok()).toBe(true);
  await page.reload();
  await expect(page.getByRole("link", { name, exact: true })).toHaveCount(0);
  expect(await ids()).not.toContain(product.id);
  await admin.client.dispose();
});
