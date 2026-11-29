import assert from "node:assert/strict";
import test from "node:test";
import { QueryClient } from "@tanstack/react-query";
import { shouldBypassImageOptimization as direct } from "../src/lib/image-source.ts";
import { catalogSearchOptions } from "../src/lib/catalog-search-options.ts";

test("Firebase and Google Storage photos bypass the local optimizer", () => {
  assert.equal(direct("https://firebasestorage.googleapis.com/v0/b/store/o/products%2Fgift%2Fphoto.jpg?alt=media&token=public"), true);
  assert.equal(direct("https://storage.googleapis.com/store/products/gift/photo.jpg"), true);
});

test("web-sized product photos are resized by the optimizer", () => {
  const id = "products%2Fgift-1%2Fweb%2F3f2b8c1e-1a2b-4c3d-9e8f-0a1b2c3d4e5f.webp";
  assert.equal(direct(`https://firebasestorage.googleapis.com/v0/b/store/o/${id}?alt=media&token=public`), false);
  assert.equal(direct("https://storage.googleapis.com/store/products/gift-1/web/3f2b8c1e.webp"), false);
  // Proof photos are stored web-sized too.
  assert.equal(direct("https://firebasestorage.googleapis.com/v0/b/store/o/impact-evidence%2Fabc123%2Fweb%2F3f2b8c1e.webp?alt=media"), false);
  // Look-alike paths outside a product's web folder stay direct.
  assert.equal(direct("https://firebasestorage.googleapis.com/v0/b/store/o/products%2Fgift%2Fweb%2F..%2Fsecret.webp"), true);
  assert.equal(direct("https://firebasestorage.googleapis.com/v0/b/store/o/customizations%2Fweb%2Fx.webp"), true);
});

test("private and malformed Firebase paths also stay out of the optimizer", () => {
  for (const path of ["customizations%2Fowner%2Fpreview.png", "profiles%2Fowner%2Fphoto.png", "products-private%2Fsecret.jpg", "%zz"]) {
    assert.equal(direct("https://firebasestorage.googleapis.com/v0/b/store/o/" + path), true);
  }
  assert.equal(direct("https://storage.googleapis.com/store/customizations/private.png"), true);
});

test("authenticated previews and local drafts are delivered directly", () => {
  for (const source of ["http://localhost:4000/api/customizations/id/preview",
    "/api/customizations/id/preview", "/api/admin/orders/id/customizations/id/preview",
    "blob:http://localhost:3000/local-image", "data:image/png;base64,aGVsbG8="]) {
    assert.equal(direct(source), true, source);
  }
  assert.equal(direct("/images/landing-hero.webp"), false);
});

test("repeat search terms reuse a short-lived result, without sharing different terms", async () => {
  const client = new QueryClient();
  let calls = 0;
  const load = async term => { calls++; return [{ id: term }]; };
  try {
    assert.deepEqual(await client.fetchQuery(catalogSearchOptions(" tea ", load)), [{ id: "tea" }]);
    await client.fetchQuery(catalogSearchOptions("tea", load));
    assert.equal(calls, 1);
    await client.fetchQuery(catalogSearchOptions("candle", load));
    assert.equal(calls, 2);
  } finally { client.clear(); }
});

test("an older response cannot overwrite a newer search result", async () => {
  const client = new QueryClient();
  let finishOld;
  const old = client.fetchQuery(catalogSearchOptions("tea", () => new Promise(resolve => { finishOld = resolve; })));
  try {
    await client.fetchQuery(catalogSearchOptions("candle", async () => [{ id: "new" }]));
    finishOld([{ id: "old" }]);
    await old;
    assert.deepEqual(client.getQueryData(["catalog-search", "candle"]), [{ id: "new" }]);
    assert.deepEqual(client.getQueryData(["catalog-search", "tea"]), [{ id: "old" }]);
  } finally { client.clear(); }
});

test("cancelling a search aborts its fetch signal and does not save an empty result", async () => {
  const client = new QueryClient();
  let signal;
  const pending = client.fetchQuery(catalogSearchOptions("tea", (_, value) => {
    signal = value;
    return new Promise((resolve, reject) => value.addEventListener("abort", () => reject(new Error("Aborted")), { once: true }));
  })).catch(() => undefined);
  try {
    await client.cancelQueries({ queryKey: ["catalog-search", "tea"] });
    await pending;
    assert.equal(signal.aborted, true);
    assert.equal(client.getQueryData(["catalog-search", "tea"]), undefined);
  } finally { client.clear(); }
});

test("a failed search remains an error rather than a successful empty collection", async () => {
  const client = new QueryClient();
  try {
    await assert.rejects(client.fetchQuery(catalogSearchOptions("tea", async () => {
      throw Error("Search unavailable");
    })), /Search unavailable/);
    const state = client.getQueryState(["catalog-search", "tea"]);
    assert.equal(state.status, "error");
    assert.equal(state.data, undefined);
  } finally { client.clear(); }
});
