import { expect, type Page, type Route } from "@playwright/test";
import type { AccountProfile } from "../src/types/account-profile";
import type { SavedPaymentMethod } from "../src/types/account-saved";
import type { CheckoutQuote } from "../src/types/checkout";

export const testPhone = "+447700900000";
export const profileFixture: AccountProfile = {
  displayName: "Checkout Tester", email: "checkout@example.test", emailVerified: true,
  phone: testPhone, phoneVerified: true, avatarUrl: null,
  addresses: [{ id: "test-address", label: "Test address", fullName: "Checkout Tester",
    line1: "10 Test Street", line2: null, city: "London", region: null,
    postalCode: "SW1A 1AA", country: "United Kingdom", countryCode: "GB",
    phone: testPhone, primary: true }],
};
export const cardFixture: SavedPaymentMethod = {
  id: "test-card", cardholderName: "Checkout Tester", brand: "visa", lastFour: "4242",
  expiryMonth: 12, expiryYear: 2099, primary: true, createdAt: "2026-01-01T00:00:00.000Z",
};
const packaging: CheckoutQuote["packaging"] = {
  id: "recycled-box", name: "Recycled box", description: "Recyclable gift box",
  priceCents: 0, co2SavingsKg: 1, plasticAvoidedGrams: 20, ecoBonusPoints: 5,
};
const delivery: CheckoutQuote["delivery"] = {
  id: "standard", name: "Standard delivery", description: "Tracked delivery",
  priceCents: 500, co2OffsetKg: 0, ecoBonusPoints: 0, estimatedDays: "3–5 business days",
};
export const quoteFixture: CheckoutQuote = {
  items: [{ itemId: "test-item", productId: "test-product", slug: "test-gift", name: "Acceptance gift",
    image: null, priceCents: 3000, currency: "GBP", quantity: 1, lineTotalCents: 3000,
    stockQuantity: 10, available: true, exceedsStock: false, personalizationAvailable: true,
    ecoScore: 80, customization: null, option: null, optionLabel: null }],
  packaging, delivery, packagingOptions: [packaging], deliveryOptions: [delivery],
  subtotalCents: 3000, personalizationCents: 0, totalCents: 3500, currency: "GBP",
  impact: { score: 80, grade: "A", co2SavedKg: 1, plasticAvoidedGrams: 20,
    methodologyVersion: "test-v1", estimated: true },
  ecoContribution: null, rewardDiscount: null, promotionDiscount: null, paymentMethod: "pay_on_delivery",
};

export function deferred() {
  let release!: () => void;
  const promise = new Promise<void>(resolve => { release = resolve; });
  return { promise, release };
}

export async function mockCheckout(page: Page, options: {
  profile?: () => Promise<AccountProfile>;
  cards?: () => Promise<SavedPaymentMethod[]>;
  write?: (route: Route) => Promise<void>;
} = {}) {
  const writes: { path: string; body: Record<string, unknown> }[] = [];
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/api/**", async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (!["GET", "HEAD", "OPTIONS"].includes(request.method())) {
      writes.push({ path, body: request.postDataJSON() });
      if (options.write) return options.write(route);
      return route.abort(); // No test write is ever forwarded to the real API.
    }
    if (path === "/api/account/profile") return route.fulfill({ json: await options.profile?.() ?? profileFixture });
    if (path === "/api/account/payment-methods") return route.fulfill({ json: await options.cards?.() ?? [] });
    if (path === "/api/checkout/quote") return route.fulfill({ json: quoteFixture });
    if (path === "/api/auth/csrf") return route.fulfill({ json: { csrfToken: "acceptance-test-csrf-not-a-live-token" } });
    if (path === "/api/account/preferences") return route.fulfill({ json: {
      occasions: [], packaging: "recycled-box", cardStyle: "classic", avoidPlasticExtras: false,
      occasionReminders: false, newCollectionUpdates: false, impactMilestones: false,
    } });
    if (path === "/api/eco-contributions/summary") return route.fulfill({ json: {
      rewardPoints: 0, contributions: [], trees: [], vouchers: [],
    } });
    if (path === "/api/cart") return route.fulfill({ json: {
      items: quoteFixture.items, totalQuantity: 1, subtotalCents: 3000, personalizationCents: 0,
      totalCents: 3000, currency: "GBP", readyForCheckout: true, updatedAt: null,
    } });
    return route.continue(); // Read-only session/other requests still use the running app.
  });
  return { writes, errors };
}

export async function toPayment(page: Page) {
  await page.getByRole("button", { name: "Continue to packaging & delivery" }).click();
  await page.getByRole("button", { name: "Continue to impact" }).click();
  await page.getByRole("button", { name: "Continue to payment" }).click();
  await expect(page.getByRole("heading", { name: "Choose a payment method" })).toBeVisible();
}
export async function enterCard(page: Page) {
  await page.getByRole("button", { name: "Add a new card" }).click();
  await page.getByRole("textbox", { name: "Name on card", exact: false }).fill("Checkout Tester");
  await page.getByRole("textbox", { name: "Card number", exact: false }).fill("4242424242424242");
  await page.getByRole("textbox", { name: "Expiry", exact: false }).fill("1299");
  await page.getByLabel("Security code", { exact: false }).fill("123");
}
