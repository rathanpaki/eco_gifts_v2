import { expect, test } from "@playwright/test";

test.use({ storageState: process.env.ECO_E2E_CUSTOMER_STATE });
test.skip(!process.env.ECO_E2E_CUSTOMER_STATE, "Provide a disposable customer session.");

test("both-side editing survives a cancelled discard and nested dialogs release scrolling", async ({ page, request }) => {
  const session = await request.get("http://localhost:4000/api/auth/me");
  expect(session.ok()).toBe(true);
  expect((await session.json()).user.role).toBe("USER");
  const catalog = await request.get("http://localhost:4000/api/products?limit=12&personalizable=true");
  expect(catalog.ok()).toBe(true);
  const product = (await catalog.json()).items.find((item: { inStock: boolean }) => item.inStock);
  expect(product, "An available personalizable product is required.").toBeTruthy();
  const writes: string[] = [];
  await page.route("http://localhost:4000/api/**", route => {
    const method = route.request().method();
    if (["GET", "HEAD", "OPTIONS"].includes(method)) return route.continue();
    writes.push(method + " " + new URL(route.request().url()).pathname);
    return route.abort(); // Never save a design or modify this customer's bag.
  });
  await page.goto("/shop/" + product.slug);
  const open = page.getByRole("button", { name: "Personalize this gift", exact: false });
  await open.click();
  const editor = page.getByRole("dialog", { name: "Every gift tells your story" });
  await expect(editor).toBeVisible();
  await editor.getByRole("button", { name: "Add text", exact: true }).click();
  await editor.getByRole("textbox", { name: "Text 1", exact: true }).fill("Front acceptance text");
  await editor.locator('input[type="file"]').setInputFiles("public/images/candle.jpeg");
  await expect(editor.getByRole("button", { name: "Image 1", exact: true })).toBeVisible();
  await editor.getByRole("button", { name: /^back$/i }).click();
  await expect(editor.getByRole("button", { name: "Image 1", exact: true })).toHaveCount(0);
  await editor.getByRole("button", { name: "Add text", exact: true }).click();
  await editor.getByRole("textbox", { name: "Text 1", exact: true }).fill("Back acceptance text");
  await editor.getByRole("button", { name: /^front$/i }).click();
  await expect(editor.getByRole("textbox", { name: "Text 1", exact: true })).toHaveValue("Front acceptance text");
  await expect(editor.getByRole("button", { name: "Image 1", exact: true })).toBeVisible();
  expect(await editor.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  await editor.getByRole("button", { name: "Back to product", exact: true }).click();
  const discard = page.getByRole("dialog", { name: "Discard your changes?" });
  await expect(discard.getByRole("button", { name: "Keep editing" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(discard).toHaveCount(0);
  await expect(editor).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe("hidden");
  await editor.getByRole("button", { name: /^back$/i }).click();
  await expect(editor.getByRole("textbox", { name: "Text 1", exact: true })).toHaveValue("Back acceptance text");
  await editor.getByRole("button", { name: "Back to product", exact: true }).click();
  await discard.getByRole("button", { name: "Discard changes", exact: true }).click();
  await expect(editor).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
  await expect(open).toBeFocused();
  await open.click();
  await expect(editor.getByRole("textbox", { name: "Text 1", exact: true })).toHaveCount(0);
  await editor.getByRole("button", { name: "Back to product", exact: true }).click();
  expect(writes).toEqual([]);
});
