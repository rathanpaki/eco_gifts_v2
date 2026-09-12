const STORAGE_HOSTS = new Set(["firebasestorage.googleapis.com", "storage.googleapis.com"]);
const API_IMAGE_ORIGIN = new URL(
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000",
).origin;

export function shouldBypassImageOptimization(source: string): boolean {
  if (source.startsWith("blob:") || source.startsWith("data:")) return true;
  if (/^\/api\/(customizations|admin\/orders)\//.test(source)) return true;
  try {
    const url = new URL(source);
    if (url.origin === API_IMAGE_ORIGIN) return true;
    // Firebase Storage's image endpoint can be available while the local Next
    // optimizer times out. Keep all bucket objects on their direct URL.
    return url.protocol === "https:" && STORAGE_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
}
