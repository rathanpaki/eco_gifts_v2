import assert from "node:assert/strict";
import test from "node:test";
import { addBusinessDays, deliveryWindow, formatDeliveryWindow } from "../src/lib/delivery-estimate.ts";

const day = (iso) => new Date(`${iso}T10:00:00`);
const ymd = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

test("business days skip weekends", () => {
  // Friday + 1 business day is Monday.
  assert.equal(ymd(addBusinessDays(day("2026-11-27"), 1)), "2026-11-30");
  assert.equal(ymd(addBusinessDays(day("2026-11-23"), 5)), "2026-11-30");
});

test("delivery window adds handling days to 3–5 day transit", () => {
  // Monday 23 Nov + 2 handling days: earliest 5, latest 7 business days.
  const window = deliveryWindow(day("2026-11-23"), 2);
  assert.equal(ymd(window.earliest), "2026-11-30");
  assert.equal(ymd(window.latest), "2026-12-02");
});

test("the delivery estimate is always in the future, never a fixed date", () => {
  const now = new Date();
  const window = deliveryWindow(now, 0);
  assert.ok(window.earliest > now);
  assert.ok(window.latest >= window.earliest);
});

test("formatted window names both dates", () => {
  const text = formatDeliveryWindow(deliveryWindow(day("2026-11-23"), 2));
  assert.match(text, /^Arrives /);
  assert.match(text, /30/);
  assert.match(text, /2/);
});
