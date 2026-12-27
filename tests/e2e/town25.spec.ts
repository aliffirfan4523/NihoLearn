import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

// The 2.5D town is the street. The older walking street is one press away.
test.use({ storageState: { cookies: [], origins: [] } });
test.beforeEach(async ({ page }) => {
  await signUp(page.request);
});

test("the street opens the town, and remembers which of the two was asked for", async ({ page }) => {
  await page.goto("/street");
  const town = page.frameLocator("iframe[title='Your town']");
  await town.getByRole("button", { name: "Old street" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Your street" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Your street" })).toBeVisible();
  await expect(page.locator("iframe[title='Your town']")).toHaveCount(0);
  await page.getByRole("button", { name: "Houses" }).click();
  await page.getByRole("button", { name: "New town" }).click();
  await expect(town.locator("#yen")).toBeVisible();
});

test("the switch opens the new town, remembers it, and leads back", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/street?town=new");
  const town = page.frameLocator("iframe[title='Your town']");
  await expect(town.locator("#yen")).toHaveText("¥3,000");
  await expect(page).toHaveURL(/\/street$/);

  await page.reload();
  await expect(town.getByRole("button", { name: "Old street" })).toBeVisible();
  await town.getByRole("button", { name: "Old street" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Your street" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("a slow town says it is loading until it has arrived", async ({ page }) => {
  let send = () => {};
  const held = new Promise<void>((done) => (send = done));
  await page.route(/\/town25\/index\.html/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/street", { waitUntil: "domcontentloaded" });
  await expect(page.locator("iframe[title='Your town']")).toBeAttached();
  await expect(page.getByText("Loading")).toBeVisible();
  send();
  await expect(page.getByText("Loading")).toHaveCount(0);
});
