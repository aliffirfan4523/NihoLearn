import { expect, test, type Page } from "@playwright/test";
import { signUp } from "../support/account";

// The 2.5D town is the street. The older walking street is one press away.
test.use({ storageState: { cookies: [], origins: [] } });
test.beforeEach(async ({ page }) => {
  await signUp(page.request);
});

const oldHeading = (page: Page) => page.getByRole("heading", { level: 1, name: "Your street" });

/** The older street is asked for in the town's Settings, out of reach of a stray thumb. */
async function toOldStreet(page: Page) {
  const town = page.frameLocator("iframe[title='Your town']");
  await expect(town.locator("#yen")).toBeVisible();
  await expect(town.getByRole("button", { name: "Old street" })).toBeHidden();
  await town.getByRole("button", { name: "Settings" }).click();
  await town.getByRole("button", { name: "Old street" }).click();
}

test("the street opens the town, and remembers which of the two was asked for", async ({ page }) => {
  await page.goto("/street");
  const town = page.frameLocator("iframe[title='Your town']");
  await toOldStreet(page);
  await expect(oldHeading(page)).toBeVisible();
  await page.reload();
  await expect(oldHeading(page)).toBeVisible();
  await expect(page.locator("iframe[title='Your town']")).toHaveCount(0);
  // The way back is on the street itself, with no panel to open or scroll.
  await expect(page.getByRole("button", { name: "New town" })).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: "New town" }).click();
  await expect(town.locator("#yen")).toBeVisible();
});

test("a phone held sideways can leave the older street too", async ({ browser }, info) => {
  test.skip(info.project.name !== "phone", "phones only");
  const context = await browser.newContext({ viewport: { width: 740, height: 360 }, hasTouch: true, isMobile: true, storageState: { cookies: [], origins: [] } });
  const page = await context.newPage();
  await signUp(page.request);
  await page.goto("/street?town=old");
  await expect(page.getByRole("dialog", { name: "The street, full screen" })).toBeVisible();
  await expect(page.getByRole("button", { name: "New town" })).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: "New town" }).click();
  await expect(page.frameLocator("iframe[title='Your town']").locator("#yen")).toBeVisible();
  await context.close();
});

test("the switch opens the new town, remembers it, and leads back", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/street?town=new");
  const town = page.frameLocator("iframe[title='Your town']");
  await expect(town.locator("#yen")).toHaveText("¥3,000");
  await expect(page).toHaveURL(/\/street$/);

  await page.reload();
  await toOldStreet(page);
  await expect(oldHeading(page)).toBeVisible();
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
