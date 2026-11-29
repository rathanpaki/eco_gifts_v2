"use client";

import { z } from "zod";

export const clientApiBaseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000").replace(/\/$/, "");
const csrfSchema = z.object({ csrfToken: z.string().min(32) });
const CSRF_REJECTED = "Invalid CSRF token.";

// Each /auth/csrf call replaces the CSRF cookie, so concurrent mutations must
// share one token: otherwise a later fetch invalidates an earlier request's header.
let csrfToken: Promise<string> | null = null;

async function fetchCsrfToken(): Promise<string> {
  const response = await fetch(`${clientApiBaseUrl}/api/auth/csrf`, {
    cache: "no-store",
    credentials: "include",
  });
  if (!response.ok) throw new Error("A secure request could not be initialized.");
  return csrfSchema.parse(await response.json()).csrfToken;
}

/** Returns the shared CSRF token, fetching it once per page session. */
export function getCsrfToken(): Promise<string> {
  csrfToken ??= fetchCsrfToken().catch((error: unknown) => {
    csrfToken = null;
    throw error;
  });
  return csrfToken;
}

/** Forgets the shared token, e.g. after sign-out cleared the CSRF cookie. */
export function resetCsrfToken(): void {
  csrfToken = null;
}

async function send(path: string, init: RequestInit, token: string): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("X-CSRF-Token", token);
  return fetch(`${clientApiBaseUrl}/api${path}`, { ...init, headers, credentials: "include" });
}

export async function apiMutation(path: string, init: RequestInit = {}): Promise<Response> {
  const token = await getCsrfToken();
  let response = await send(path, init, token);
  // The cookie may have expired or been replaced (another tab, sign-out); the
  // guard rejects before any handler runs, so one retry with a new token is safe.
  if (response.status === 403 && (await apiResponseMessage(response.clone())) === CSRF_REJECTED) {
    if (csrfToken && (await csrfToken) === token) resetCsrfToken();
    response = await send(path, init, await getCsrfToken());
  }
  if (!response.ok) throw new Error(await apiResponseMessage(response));
  if (path === "/auth/logout") resetCsrfToken();
  return response;
}

export async function apiResponseMessage(response: Response): Promise<string> {
  try {
    const body = z.object({ message: z.union([z.string(), z.array(z.string())]) }).parse(await response.json());
    return Array.isArray(body.message) ? body.message.join(" ") : body.message;
  } catch {
    return "The request could not be completed.";
  }
}
