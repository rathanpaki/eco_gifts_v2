import assert from "node:assert/strict";
import test from "node:test";
import { authDestination, authHref, safeReturnPath } from "../src/lib/auth-navigation.ts";
import { activeCatalogFilters, catalogResultLabel, clearCatalogFilters } from "../src/lib/catalog-filter-state.ts";
import { validationErrors } from "../src/lib/form-errors.ts";
import { addressInputSchema, profileInputSchema } from "../src/lib/schemas/profile-input.schema.ts";

test("sign-in, sign-up and password reset keep the checkout promotion", () => {
  const destination = "/checkout?promoCode=SPRING20";
  for (const page of ["sign-in", "sign-up", "forgot-password"]) {
    const link = new URL(authHref(page, destination), "https://example.test");
    assert.equal(link.searchParams.get("next"), destination);
    assert.equal(authDestination({ role: "USER" }, link.searchParams.get("next")), destination);
  }
});

test("return paths reject external destinations, auth loops and admin pages", () => {
  for (const path of ["https://example.test", "//example.test", "/\\example.test",
    "/%2fexample.test", "/%5cexample.test", "/admin/orders", "/api/orders",
    "/sign-in?next=/checkout", "/forgot-password", "/../admin", "/%zz"]) {
    assert.equal(safeReturnPath(path), undefined, path);
    assert.equal(authDestination({ role: "USER" }, path), "/account", path);
  }
  assert.equal(authDestination({ role: "ADMIN" }, "/checkout"), "/admin");
});

test("a personalized product destination and query survive authentication", () => {
  const path = "/shop/soy-candle?personalize=true#details";
  assert.equal(safeReturnPath(path), path);
  assert.equal(authDestination({ role: "USER" }, path), path);
});

test("removing one filter keeps all unrelated facets and sorting", () => {
  const query = { search: "gift", category: "Artisan Home", occasion: "wedding",
    minPriceCents: 5000, maxPriceCents: 10000, plasticFree: true, personalizable: true,
    sort: "price-desc", page: 2 };
  const filters = activeCatalogFilters(query);
  assert.equal(filters.length, 6);
  for (const filter of filters) {
    const changed = { ...query, ...filter.remove };
    assert.equal(changed.sort, "price-desc");
    assert.equal(activeCatalogFilters(changed).length, 5);
  }
  assert.equal(activeCatalogFilters({ ...query, ...clearCatalogFilters }).length, 0);
  assert.equal({ ...query, ...clearCatalogFilters }.sort, "price-desc");
});

test("filter labels show exact price bounds and false feature selections", () => {
  assert.equal(activeCatalogFilters({ maxPriceCents: 4999 })[0].label, "Under £50");
  assert.equal(activeCatalogFilters({ minPriceCents: 10001 })[0].label, "Over £100");
  assert.equal(activeCatalogFilters({ minPriceCents: 0, maxPriceCents: 0 })[0].label, "£0–£0");
  assert.equal(activeCatalogFilters({ plasticFree: false, personalizable: false }).length, 2);
});

test("catalogue result ranges handle empty and last pages", () => {
  assert.equal(catalogResultLabel(30, 1, 12, 12), "Showing 1–12 of 30 gifts");
  assert.equal(catalogResultLabel(30, 3, 12, 6), "Showing 25–30 of 30 gifts");
  assert.equal(catalogResultLabel(0, 1, 12, 0), "0 gifts found");
  assert.equal(catalogResultLabel(1, 1, 12, 1), "Showing 1–1 of 1 gift");
});

const address = { label: " Home ", fullName: "Sarah James", line1: "12 High Street",
  line2: "", city: "London", region: "", postalCode: "SW1A 1AA",
  country: "United Kingdom", countryCode: "gb", phone: "+44 7700 900000", primary: true };

test("address input normalizes values without discarding optional fields", () => {
  const parsed = addressInputSchema.parse(address);
  assert.equal(parsed.label, "Home");
  assert.equal(parsed.countryCode, "GB");
  assert.equal(parsed.line2, "");
});

test("address errors identify missing fields and match server length limits", () => {
  const result = addressInputSchema.safeParse({ ...address, fullName: "", phone: "",
    country: "", label: "x".repeat(41), postalCode: "x".repeat(31) });
  assert.equal(result.success, false);
  const errors = validationErrors(result.error.issues);
  for (const field of ["fullName", "phone", "country", "label", "postalCode"]) assert.ok(errors[field]);
});

test("profile validation requires a name, permits no phone, and rejects invalid phones", () => {
  assert.equal(profileInputSchema.safeParse({ displayName: " ", phone: "" }).success, false);
  assert.deepEqual(profileInputSchema.parse({ displayName: " Sarah ", phone: "" }), { displayName: "Sarah", phone: undefined });
  assert.equal(profileInputSchema.safeParse({ displayName: "Sarah", phone: "abc" }).success, false);
});

test("one helpful message is retained per invalid field", () => {
  assert.deepEqual(validationErrors([
    { path: ["password"], message: "Use at least 12 characters." },
    { path: ["password"], message: "Include a number." },
    { path: ["email"], message: "Enter a valid email." },
  ]), { password: "Use at least 12 characters.", email: "Enter a valid email." });
});
