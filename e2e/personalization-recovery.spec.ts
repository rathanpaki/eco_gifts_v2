import { expect, test, type Page } from "@playwright/test";
import { api, customer, seedProduct } from "./emulator-setup";

test.skip(process.env.ECO_E2E_EMULATORS !== "true", "Requires the isolated Firebase demo emulators.");

test.beforeEach(async ({ context }) => {
  await seedProduct("ux-personalizable-candle");
  await customer(context);
});

test("a failed upload keeps both sides and images through reload, then saves and reopens", async ({ page }) => {
  await page.goto("/shop/ux-personalizable-candle");
  await page.getByRole("button", { name: /Personalize this gift/ }).click();
  const editor = page.getByRole("dialog", { name: "Every gift tells your story" });
  await editor.getByRole("button", { name: "Add text", exact: true }).click();
  await editor.getByRole("textbox", { name: "Text 1", exact: true }).fill("A recovered front");
  await editor.locator('input[type="file"]').setInputFiles("public/images/candle.jpeg");
  await expect(editor.getByRole("button", { name: "Image 1", exact: true })).toBeEnabled();
  await editor.getByRole("button", { name: /^back$/i }).click();
  await editor.getByRole("button", { name: "Add text", exact: true }).click();
  await editor.getByRole("textbox", { name: "Text 1", exact: true }).fill("A recovered back");
  await expect(editor.getByRole("status")).toContainText("Draft saved in this browser");
  let committedId = "";
  await page.route(api + "/customizations", async route => {
    const response = await route.fetch();
    expect(response.ok()).toBe(true);
    committedId = (await response.json()).id;
    await route.fulfill({ status: 503, json: { message: "Upload temporarily unavailable. Please retry." } });
  }, { times: 1 });
  await editor.getByRole("button", { name: "Review personalization", exact: true }).click();
  await expect(editor.getByRole("alert")).toContainText("Upload temporarily unavailable");
  page.once("dialog", dialog => dialog.accept());
  await page.reload();
  await page.getByRole("button", { name: /Personalize this gift/ }).click();
  await expect(editor.getByRole("textbox", { name: "Text 1", exact: true })).toHaveValue("A recovered front");
  await expect(editor.getByRole("button", { name: "Image 1", exact: true })).toBeEnabled();
  await editor.getByRole("button", { name: /^back$/i }).click();
  await expect(editor.getByRole("textbox", { name: "Text 1", exact: true })).toHaveValue("A recovered back");
  const savedResponse = page.waitForResponse(response => response.url() === api + "/customizations" && response.request().method() === "POST");
  await editor.getByRole("button", { name: "Review personalization", exact: true }).click();
  const retried = await savedResponse;
  expect(retried.ok()).toBe(true);
  expect((await retried.json()).id).toBe(committedId);
  await useReviewedDesign(page);
  await expect(editor).toHaveCount(0);
  await expect(page).toHaveURL(/customizationId=/);
  await page.reload();
  await page.getByRole("button", { name: /Edit personalization/ }).click();
  await expect(editor.getByRole("textbox", { name: "Text 1", exact: true })).toHaveValue("A recovered front");
  await expect(editor.getByRole("button", { name: "Image 1", exact: true })).toBeEnabled();
  await editor.getByRole("button", { name: /^back$/i }).click();
  await expect(editor.getByRole("textbox", { name: "Text 1", exact: true })).toHaveValue("A recovered back");
  await editor.getByRole("textbox", { name: "Text 1", exact: true }).fill("This edit must be discarded");
  await editor.getByRole("button", { name: "Back to product", exact: true }).click();
  await page.getByRole("button", { name: "Discard changes", exact: true }).click();
  await page.getByRole("button", { name: /Edit personalization/ }).click();
  await editor.getByRole("button", { name: /^back$/i }).click();
  await expect(editor.getByRole("textbox", { name: "Text 1", exact: true })).toHaveValue("A recovered back");
});

test("an explicit discard removes only the working draft and restores scrolling", async ({ page }) => {
  await page.goto("/shop/ux-personalizable-candle");
  await page.getByRole("button", { name: /Personalize this gift/ }).click();
  const editor = page.getByRole("dialog", { name: "Every gift tells your story" });
  await editor.getByRole("button", { name: "Add text", exact: true }).click();
  await editor.getByRole("textbox", { name: "Text 1", exact: true }).fill("Discard this draft");
  await expect(editor.getByRole("status")).toContainText("Draft saved in this browser");
  await editor.getByRole("button", { name: "Back to product", exact: true }).click();
  await page.getByRole("button", { name: "Keep editing", exact: true }).click();
  await expect(editor.getByRole("textbox", { name: "Text 1", exact: true })).toHaveValue("Discard this draft");
  await editor.getByRole("button", { name: "Back to product", exact: true }).click();
  await page.getByRole("button", { name: "Discard changes", exact: true }).click();
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
  await page.getByRole("button", { name: /Personalize this gift/ }).click();
  await expect(editor.getByRole("textbox", { name: "Text 1", exact: true })).toHaveCount(0);
});
/** Step 3 of the personalizer: confirm the read-back and return to the product. */
async function useReviewedDesign(page: Page) {
  const review = page.getByRole("dialog", { name: "Review your design" });
  await review.getByRole("checkbox").check();
  await review.getByRole("button", { name: "Use design & return to product", exact: true }).click();
  await expect(review).toHaveCount(0);
}
