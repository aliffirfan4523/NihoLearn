import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

test("a visitor reaches What's new from the home page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "What's new in NihoLearn" }).click();
  await expect(page).toHaveURL("/whats-new");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What's new");
  await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();
});

test("a learner reaches What's new from Today", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/");
  await page.getByRole("link", { name: /What's new/ }).click();
  await expect(page).toHaveURL("/whats-new");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What's new");
});
