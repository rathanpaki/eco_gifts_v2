import { expect, test } from "@playwright/test";
import { api, customer, mutation, seedProduct } from "./emulator-setup";

test.skip(process.env.ECO_E2E_EMULATORS !== "true", "Requires isolated Firebase demo emulators.");

test("gift profile CRUD persists across reload and is isolated from another customer", async ({ page, context }) => {
  const owner = await customer(context);
  const other = await customer();
  await page.goto("/account/gift-profiles");
  await page.getByRole("button", { name: "Add gift profile", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Add gift profile" });
  await dialog.getByLabel("Recipient name").fill("Morgan Test");
  await dialog.getByLabel("Relationship").fill("Friend");
  await dialog.getByLabel("Occasion", { exact: true }).fill("Birthday");
  await dialog.getByLabel("Notes").fill("Likes thoughtful reusable gifts");
  await dialog.getByRole("button", { name: "Save profile", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Morgan Test", exact: true })).toBeVisible();
  const [profile] = await (await owner.client.get(api + "/account/gift-profiles")).json();
  expect(await (await other.client.get(api + "/account/gift-profiles")).json()).toEqual([]);
  const stolen = await mutation(other.client, "/account/gift-profiles/" + profile.id, "PUT", {
    recipientName: "Changed", relationship: "Friend", occasion: "Birthday", importantDate: "", notes: "" });
  expect(stolen.status()).toBe(404);
  expect((await mutation(other.client, "/account/gift-profiles/" + profile.id, "DELETE")).status()).toBe(404);
  await page.getByRole("button", { name: "Edit gift profile for Morgan Test" }).click();
  await page.getByRole("dialog").getByLabel("Recipient name").fill("Morgan Updated");
  await page.getByRole("dialog").getByRole("button", { name: "Save profile", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Morgan Updated" })).toBeVisible();
  await page.getByRole("button", { name: "Remove gift profile for Morgan Updated" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Remove profile", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Morgan Updated" })).toHaveCount(0);
  expect(await (await owner.client.get(api + "/account/gift-profiles")).json()).toEqual([]);
  await owner.client.dispose(); await other.client.dispose();
});

test("notification switches persist, hide optional updates, and mark-all-read survives reload", async ({ page, context }) => {
  await seedProduct("ux-notification-gift");
  const owner = await customer(context);
  const preferences = { occasions: ["birthdays"], packaging: "recycled-box", cardStyle: "elegant",
    avoidPlasticExtras: false, occasionReminders: true, newCollectionUpdates: true, impactMilestones: true };
  expect((await mutation(owner.client, "/account/preferences", "PUT", preferences)).ok()).toBe(true);
  const enabled = await (await owner.client.get(api + "/account/notifications")).json();
  expect(enabled.items.some((item: { category: string }) => item.category === "collections")).toBe(true);
  await page.goto("/account/notifications");
  await page.getByRole("button", { name: /Mark all.*read/i }).click();
  await expect.poll(async () => (await (await owner.client.get(api + "/account/notifications")).json()).unreadCount).toBe(0);
  await page.reload();
  expect((await (await owner.client.get(api + "/account/notifications")).json()).unreadCount).toBe(0);
  await page.goto("/account/preferences");
  await page.getByRole("switch", { name: /New collection updates/ }).click();
  await page.getByRole("button", { name: "Save preferences", exact: true }).click();
  await expect.poll(async () => (await (await owner.client.get(api + "/account/preferences")).json()).newCollectionUpdates).toBe(false);
  await page.reload();
  await expect(page.getByRole("switch", { name: /New collection updates/ })).toHaveAttribute("aria-checked", "false");
  const disabled = await (await owner.client.get(api + "/account/notifications")).json();
  expect(disabled.items.some((item: { category: string }) => item.category === "collections")).toBe(false);
  await owner.client.dispose();
});

test("dirty preferences guard logout and browser back; cancellation keeps edits", async ({ page, context, isMobile }) => {
  await customer(context);
  await page.goto("/account");
  if (isMobile) {
    await page.getByRole("button", { name: "Open navigation" }).click();
    await page.locator("summary").filter({ hasText: /^Account$/ }).click();
  }
  await page.getByRole("link", { name: "Preferences", exact: true }).filter({ visible: true }).click();
  await page.getByRole("switch", { name: /New collection updates/ }).click();
  await page.getByRole("button", { name: /Sign out/ }).filter({ visible: true }).click();
  const discard = page.getByRole("dialog", { name: "Discard your changes?" });
  await expect(discard.getByRole("button", { name: "Keep editing" })).toBeFocused();
  await discard.getByRole("button", { name: "Keep editing" }).click();
  await expect(page).toHaveURL(/account\/preferences/);
  await page.evaluate(() => history.back());
  await expect(discard).toBeVisible();
  await discard.getByRole("button", { name: "Keep editing" }).click();
  await expect(page.getByRole("switch", { name: /New collection updates/ })).toHaveAttribute("aria-checked", "true");
  await page.evaluate(() => history.back());
  await discard.getByRole("button", { name: "Discard changes", exact: true }).click();
  await expect(page).toHaveURL(/\/account$/);
});
