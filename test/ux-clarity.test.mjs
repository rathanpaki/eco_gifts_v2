import assert from "node:assert/strict";
import test from "node:test";
import { collectionState, savedChangesLabel } from "../src/lib/collection-state.ts";
import { recentOrderValues, verifiedContributionCount } from "../src/lib/account-overview-values.ts";

test("an initial request is loading, not an empty collection", () => {
  assert.equal(collectionState({ data: undefined, isPending: true, isError: false }, 0), "loading");
});

test("a failed or disabled request without data never claims the collection is empty", () => {
  for (const isError of [true, false]) {
    assert.equal(collectionState({ data: undefined, isPending: false, isError }, 0), "error");
  }
});

test("only a known empty result displays an empty state", () => {
  assert.equal(collectionState({ data: [], isPending: false, isError: false }, 0), "empty");
  assert.equal(collectionState({ data: [{ id: 1 }], isPending: false, isError: false }, 1), "ready");
});

test("a background refresh failure preserves cached results", () => {
  assert.equal(collectionState({ data: [{ id: 1 }], isPending: false, isError: true }, 1), "ready");
});

test("editing after a successful save announces unsaved changes", () => {
  assert.equal(savedChangesLabel(false, false, false), "Changes apply to this account only.");
  assert.equal(savedChangesLabel(false, true, false), "Preferences saved.");
  assert.equal(savedChangesLabel(true, true, false), "You have unsaved changes.");
});

test("an in-flight save takes priority over dirty and previous success states", () => {
  for (const dirty of [true, false]) {
    assert.equal(savedChangesLabel(dirty, true, true), "Saving your preferences…");
  }
});

const order = (id, fulfillmentStatus) => ({ id, fulfillmentStatus });

test("dashboard counts active orders and shows up to six, in their original order", () => {
  const orders = [order("completed", "delivered"), order("cancelled", "cancelled"),
    ...Array.from({ length: 8 }, (_, i) => order(String(i), i % 2 ? "shipped" : "pending"))];
  const result = recentOrderValues(orders, false);
  assert.equal(result.activeCount, 8);
  assert.equal(result.activeLabel, "Active orders");
  assert.deepEqual(result.recent.map(item => item.id), ["0", "1", "2", "3", "4", "5"]);
  assert.equal(orders.length, 10);
});

test("a paginated dashboard labels its count as recent rather than a lifetime total", () => {
  const result = recentOrderValues([order("a", "pending")], true);
  assert.equal(result.activeCount, 1);
  assert.equal(result.activeLabel, "Recent active orders");
});

test("completed orders remain discoverable when there are no active orders", () => {
  const orders = [order("a", "delivered"), order("b", "cancelled")];
  assert.deepEqual(recentOrderValues(orders, false), {
    activeCount: 0, activeLabel: "Active orders", recent: orders,
  });
  assert.deepEqual(recentOrderValues([], false).recent, []);
});

test("only verified contributions appear in the verified dashboard count", () => {
  assert.equal(verifiedContributionCount([
    { status: "verified" }, { status: "pending" }, { status: "failed" },
    { status: "verified" }, { status: "cancelled" },
  ]), 2);
  assert.equal(verifiedContributionCount([]), 0);
});
