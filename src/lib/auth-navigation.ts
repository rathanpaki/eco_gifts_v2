import type { SessionUser } from "@/types/auth";

export function safeReturnPath(value?: string): string | undefined {
  if (!value?.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u0020]/.test(value)) return;
  try {
    const url = new URL(value, "https://ecogifts.invalid");
    const path = decodeURIComponent(url.pathname);
    if (url.origin !== "https://ecogifts.invalid" || path.startsWith("//") ||
        /[\\\u0000-\u0020]/.test(path) ||
        /^\/(admin|api|sign-in|sign-up|forgot-password)(\/|$)/i.test(path)) return;
    return url.pathname + url.search + url.hash;
  } catch { return; }
}

export function authDestination(user: Pick<SessionUser, "role">, next?: string) {
  return user.role === "ADMIN" ? "/admin" : safeReturnPath(next) ?? "/account";
}

export function authHref(page: "sign-in" | "sign-up" | "forgot-password", next?: string) {
  const path = safeReturnPath(next);
  return `/${page}${path ? `?next=${encodeURIComponent(path)}` : ""}`;
}
