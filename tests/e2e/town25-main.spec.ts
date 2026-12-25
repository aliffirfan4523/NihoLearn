import { expect, test, type Page } from "@playwright/test";
import { signUp } from "../support/account";

// What a player would miss if the town took the street's place: links to a house, and the way to the lessons.
test.beforeEach(async ({ page }) => {
  await signUp(page.request);
});

const frame = (page: Page) => page.frameLocator("iframe[title='The new town (trial)']");
/** The building she is in, as the town says it. Empty out of doors and while it loads. */
const roomId = async (page: Page) => (await page.frames().find((f) => f.url().includes("/town25/"))?.evaluate(() => {
  const town = (window as unknown as { sample?: { roomId: string; room: unknown } }).sample;
  return town?.room ? town.roomId : "";
}).catch(() => "")) ?? "";

async function closeWelcome(page: Page) {
  const go = frame(page).getByRole("button", { name: /Let's go/ });
  await expect(frame(page).locator("#yen")).toBeVisible();
  if (await go.isVisible()) await go.click();
}

for (const [address, room] of [["house=bath", "bath"], ["place=ramen", "ramen"], ["house=mountain", "mountain"], ["house=school", "old-school"], ["home=tama", "tama-home"]]) {
  test(`a link with ${address} opens that building`, async ({ page }) => {
    await page.goto(`/street?town=new`);
    await closeWelcome(page);
    await page.goto(`/street?${address}`);
    await expect.poll(() => roomId(page), { timeout: 20_000 }).toBe(room);
  });
}

test("the town leads to the next lesson, and the lesson leads back", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/street?town=new");
  await closeWelcome(page);
  await frame(page).getByRole("button", { name: "Lessons", exact: true }).click();
  await frame(page).getByRole("button", { name: /opens in/ }).first().click();
  await expect(page).toHaveURL(/\/lesson\?row=/);
  await page.goto("/progress");
  await page.getByRole("link", { name: /Back to the street/ }).click();
  await expect(frame(page).locator("#yen")).toBeVisible();
  expect(errors).toEqual([]);
});

test("the town opens again with no connection", async ({ page, context }) => {
  await page.goto("/street?town=new");
  await closeWelcome(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  // Once more, so that the worker sees the page and the town.
  await page.reload();
  await expect(frame(page).locator("#yen")).toBeVisible();
  await page.waitForTimeout(1500);
  await context.setOffline(true);
  await page.reload();
  await expect(frame(page).locator("#yen")).toBeVisible({ timeout: 20_000 });
});
