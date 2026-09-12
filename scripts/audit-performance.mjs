import { performance } from "node:perf_hooks";

// Read-only baseline: no credentials, account mutations or stored-image changes.
// Start both apps first. Results omit storage download tokens and personal data.
const frontend = "http://localhost:3000";
const api = "http://localhost:4000";
const rounds = 3;

async function request(url, options = {}) {
  const start = performance.now();
  const response = await fetch(url, { signal: AbortSignal.timeout(25_000), ...options });
  const body = options.method === "HEAD" ? null : await response.arrayBuffer();
  return { response, body, ms: Math.round(performance.now() - start) };
}

async function measureRoute(base, path) {
  const samples = [];
  for (let i = 0; i < rounds; i++) {
    const result = await request(base + path);
    samples.push({ status: result.response.status, ms: result.ms, bytes: result.body.byteLength });
  }
  return { path, samples };
}

const readiness = await request(api + "/api/health");
if (!readiness.response.ok) throw Error("Start the backend before measuring.");
const catalogResponse = await request(api + "/api/products?limit=12&sort=newest");
if (!catalogResponse.response.ok) throw Error("The catalogue is unavailable.");
const catalog = JSON.parse(Buffer.from(catalogResponse.body).toString());
const routes = [];
for (const [base, path] of [
  [api, "/api/products?limit=12&sort=newest"],
  [api, "/api/store/settings"],
  [frontend, "/"], [frontend, "/shop"], [frontend, "/shop?page=2&sort=price-asc"],
]) routes.push(await measureRoute(base, path));

const images = [];
for (const product of catalog.items.slice(0, 6)) {
  const source = product.images[0]?.url;
  if (!source) continue;
  const url = new URL(source, frontend);
  if (!["firebasestorage.googleapis.com", "storage.googleapis.com", "localhost"].includes(url.hostname)) continue;
  try {
    const original = await request(url, { method: "HEAD" });
    const bytes = Number(original.response.headers.get("content-length") ?? 0);
    const optimized = await request(frontend + "/_next/image?url=" + encodeURIComponent(source) + "&w=384&q=75", {
      headers: { Accept: "image/webp" },
    });
    images.push({
      product: product.name, originalStatus: original.response.status, originalBytes: bytes,
      resizedStatus: optimized.response.status, resizedBytes: optimized.body.byteLength,
      resizedType: optimized.response.headers.get("content-type"),
      reductionPercent: bytes && optimized.response.ok
        ? Math.round(1000 * (1 - optimized.body.byteLength / bytes)) / 10 : null,
    });
  } catch (error) {
    images.push({ product: product.name, error: error.name });
  }
}
console.log(JSON.stringify({
  measuredAt: new Date().toISOString(),
  note: "Local production-server HTTP timings, not browser LCP or a load test. Image resize is 384px WebP.",
  publishedProducts: catalog.totalItems, routes, images,
}, null, 2));
