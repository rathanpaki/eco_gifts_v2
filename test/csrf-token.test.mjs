import assert from "node:assert/strict";
import test from "node:test";
import { apiMutation, resetCsrfToken } from "../src/services/client-api.ts";

function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function fakeApi({ rejectFirst = false } = {}) {
  let issued = 0;
  let cookie = null;
  let rejected = false;
  const calls = { csrf: 0, mutations: [] };
  globalThis.fetch = async (url, init = {}) => {
    if (String(url).endsWith("/api/auth/csrf")) {
      calls.csrf += 1;
      cookie = `token-${++issued}`.padEnd(40, "x");
      return json(200, { csrfToken: cookie });
    }
    const header = new Headers(init.headers).get("X-CSRF-Token");
    calls.mutations.push(header);
    if ((rejectFirst && !rejected) || header !== cookie) {
      rejected = true;
      return json(403, { message: "Invalid CSRF token." });
    }
    return json(200, { ok: true });
  };
  return calls;
}

test("concurrent mutations share one CSRF token instead of invalidating each other", async () => {
  resetCsrfToken();
  const calls = fakeApi();
  await Promise.all([
    apiMutation("/cart/items/a", { method: "PATCH" }),
    apiMutation("/cart/items/b", { method: "PATCH" }),
    apiMutation("/cart/items/c", { method: "PATCH" }),
  ]);
  assert.equal(calls.csrf, 1);
  assert.equal(new Set(calls.mutations).size, 1);
});

test("a rejected CSRF token is refreshed and the request retried once", async () => {
  resetCsrfToken();
  const calls = fakeApi({ rejectFirst: true });
  const response = await apiMutation("/cart/items/a", { method: "PATCH" });
  assert.equal(response.status, 200);
  assert.equal(calls.csrf, 2);
  assert.equal(calls.mutations.length, 2);
});
