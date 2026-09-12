import { createRequire } from "node:module";
import { resolve } from "node:path";
import { expect, request, type APIRequestContext, type BrowserContext } from "@playwright/test";

const backend = createRequire(resolve(process.cwd(), "../eco_gifts-_v2-B/package.json"));
export const project = "demo-ecogifts-e2e";
export const password = "Local-test-only-123!";
export const api = "http://localhost:4000/api";

export function emulatorDb() {
  if (process.env.ECO_E2E_EMULATORS !== "true") throw new Error("This test requires the isolated demo emulators.");
  process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";
  process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";
  process.env.FIREBASE_STORAGE_EMULATOR_HOST = "127.0.0.1:9199";
  const { getApps, initializeApp } = backend("firebase-admin/app");
  const app = getApps().find((entry: { name: string }) => entry.name === "ux-acceptance")
    ?? initializeApp({ projectId: project, storageBucket: `${project}.appspot.com` }, "ux-acceptance");
  return { db: backend("firebase-admin/firestore").getFirestore(app), auth: backend("firebase-admin/auth").getAuth(app), Timestamp: backend("firebase-admin/firestore").Timestamp };
}

export async function seedProduct(id: string) {
  const { db, Timestamp } = emulatorDb();
  const product = { sku: id.toUpperCase(), slug: id, name: "Acceptance Soy Candle", status: "active",
    shortDescription: "An isolated test gift.", description: "A local acceptance-test candle with personalizable artwork.",
    category: "Artisan Home", occasions: ["birthday", "wedding"], searchTerms: ["acceptance", "soy", "candle"],
    priceCents: 3200, currency: "GBP", stockQuantity: 50, lowStockThreshold: 5,
    personalizationAvailable: true, plasticFree: false, ecoScore: 90,
    ecoEvidence: { materialsVerified: true, packagingVerified: true, contributionVerified: true },
    images: [], featuredRank: 1, createdAt: Timestamp.now(), updatedAt: Timestamp.now(),
  };
  await db.collection("products").doc(id).set(product);
  await db.collection("productSlugs").doc(id).set({ productId: id });
  return product;
}

export async function mutation(client: APIRequestContext, path: string, method: string, data?: unknown) {
  const csrf = await client.get(api + "/auth/csrf");
  expect(csrf.ok()).toBe(true);
  const { csrfToken } = await csrf.json();
  return client.fetch(api + path, { method, headers: { "X-CSRF-Token": csrfToken, Origin: "http://localhost:3000" }, data });
}

export async function customer(context?: BrowserContext, role: "USER" | "ADMIN" = "USER") {
  const { auth } = emulatorDb();
  const uid = "ux-" + crypto.randomUUID();
  const email = `${uid}@example.test`;
  await auth.createUser({ uid, email, password, displayName: "Acceptance Customer", emailVerified: true });
  await auth.setCustomUserClaims(uid, { role });
  const client = await request.newContext();
  const signed = await client.post("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=local-demo", { data: { email, password, returnSecureToken: true } });
  expect(signed.ok()).toBe(true);
  const { idToken } = await signed.json();
  const response = await mutation(client, "/auth/session", "POST", { idToken, rememberMe: true });
  if (!response.ok()) throw new Error(`Local test sign-in failed (${response.status()}): ${await response.text()}`);
  const session = await response.json();
  expect(session.user.uid).toBe(uid);
  if (context) await context.addCookies((await client.storageState()).cookies);
  return { client, uid, email, idToken };
}
