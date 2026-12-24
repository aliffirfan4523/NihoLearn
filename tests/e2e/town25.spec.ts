import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

// The 2.5D town is a trial behind a switch.
test.beforeEach(async ({ page }) => {
  await signUp(page.request);
});

test("the street is as before unless this device asks for the new town", async ({ page }) => {
  await page.goto("/street");
  await expect(page.getByRole("heading", { level: 1, name: "Your street" })).toBeVisible();
  await expect(page.locator("iframe[title='The new town (trial)']")).toHaveCount(0);
});

test("the switch opens the new town, remembers it, and leads back", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/street?town=new");
  const town = page.frameLocator("iframe[title='The new town (trial)']");
  await expect(town.locator("#yen")).toHaveText("¥3,000");
  await expect(page).toHaveURL(/\/street$/);

  await page.reload();
  await expect(town.getByRole("button", { name: "Old street" })).toBeVisible();
  await town.getByRole("button", { name: "Old street" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Your street" })).toBeVisible();
  expect(errors).toEqual([]);
});
