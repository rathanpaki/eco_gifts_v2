import { expect, test } from "@playwright/test";

// A deterministic browser-only failure: no catalogue or stored image is changed.
test("product photos recover from an unavailable resize service", async ({ page }) => {
  await page.route("**/_next/image?*", route => route.fulfill({ status: 503, body: "Unavailable" }));
  await page.route(/^https:\/\/(firebasestorage|storage)\.googleapis\.com\//, route => {
    const path = decodeURIComponent(new URL(route.request().url()).pathname);
    if (!path.includes("/products/") && !path.includes("/o/products/")) return route.continue();
    return route.fulfill({
      status: 200,
      contentType: "image/jpeg",
      path: "public/images/candle.jpeg",
    });
  });
  await page.goto("/shop");
  const photo = page.locator("article.card img").first();
  await photo.scrollIntoViewIfNeeded();
  await expect(photo).toHaveAttribute("src", /^https:\/\/(firebasestorage|storage)\.googleapis\.com\//);
  await expect(photo).not.toHaveAttribute("srcset");
  await expect.poll(() => photo.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
});
