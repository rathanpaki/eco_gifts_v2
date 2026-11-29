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
    if (url.protocol !== "https:" || !STORAGE_HOSTS.has(url.hostname)) return false;
    // Web-sized product photos (stored by the API since upload-time
    // optimisation) are small enough for Next to fetch and resize per screen.
    // Legacy multi-megabyte originals and private objects stay direct: the
    // optimizer gives up after 7 s and would only add a delay before fallback.
    return !OPTIMIZED_PRODUCT_PHOTO.test(storageObjectPath(url));
  } catch {
    // Relative sources such as /images/… are local assets Next can optimise.
    return false;
  }
}

/**
 * Web-sized photos stored by the API: products/{id}/web/{image}.webp and
 * impact-evidence/{id}/web/{image}.webp (see the API's product-image.optimizer).
 */
const OPTIMIZED_PRODUCT_PHOTO = /^(products|impact-evidence)\/[A-Za-z0-9_-]{1,128}\/web\/[A-Za-z0-9-]{1,64}\.webp$/;

function storageObjectPath(url: URL): string {
  if (url.hostname === "firebasestorage.googleapis.com") {
    const match = url.pathname.match(/^\/v0\/b\/[^/]+\/o\/([^/]+)$/);
    if (!match) return "";
    try {
      return decodeURIComponent(match[1]);
    } catch {
      return ""; // Malformed encoding: never treat it as an optimised photo.
    }
  }
  // storage.googleapis.com/{bucket}/{object path}
  return url.pathname.split("/").slice(2).join("/");
}
