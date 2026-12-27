import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

test.beforeEach(async ({ page }) => {
  await signUp(page.request);
  await page.goto("/practice?show=drills");
});

test("a stall far down the page is one tap away", async ({ page }) => {
  await page.getByRole("navigation", { name: "Jump to" }).getByRole("link", { name: "Listen" }).click();
  await expect(page.getByRole("link", { name: /^Dictation/ })).toBeInViewport();
});

test("a word can be looked up from Practice", async ({ page }) => {
  await page.getByRole("link", { name: /^Look up a word/ }).click();
  await expect(page).toHaveURL(/\/n5\/vocabulary$/);
  await expect(page.getByRole("searchbox")).toBeVisible();
});
