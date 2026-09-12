import { expect, type APIRequestContext } from "@playwright/test";
import { mutation, seedProduct } from "./emulator-setup";

export const address = { fullName: "Acceptance Customer", phone: "+447700900123",
  addressLine1: "10 Test Street", city: "London", postalCode: "SW1A 1AA", countryCode: "GB" };

export async function apiOrder(client: APIRequestContext) {
  const productId = "ux-order-" + crypto.randomUUID();
  await seedProduct(productId);
  const requested = await mutation(client, "/account/phone/request-verification", "POST", { phone: address.phone });
  expect(requested.ok(), await requested.text()).toBe(true);
  if (!(await requested.json()).alreadyVerified) {
    const verified = await mutation(client, "/account/phone/verify", "POST", { phone: address.phone, code: "123456" });
    expect(verified.ok(), await verified.text()).toBe(true);
  }
  expect((await mutation(client, "/cart/items", "POST", { productId, quantity: 1 })).ok()).toBe(true);
  const response = await mutation(client, "/checkout/orders", "POST", { address, idempotencyKey: crypto.randomUUID(),
    packagingId: "recycled-box", deliveryId: "standard", paymentMethod: "pay_on_delivery" });
  expect(response.ok(), await response.text()).toBe(true);
  return response.json();
}

export async function completeOrder(client: APIRequestContext, orderId: string) {
  for (const status of ["confirmed", "processing", "shipped", "delivered"]) {
    const response = await mutation(client, `/admin/orders/${orderId}/status`, "PATCH", { status });
    expect(response.ok(), await response.text()).toBe(true);
  }
}
