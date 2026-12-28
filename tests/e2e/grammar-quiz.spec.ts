import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";

test("a learner is quizzed on the grammar points from their page", async ({ page }) => {
  await signUp(page.request);
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/n5/grammar");
  await page.screenshot({ path: `test-results/pictures/grammar-list-${test.info().project.name}.png` });
  await page.getByRole("link", { name: "Quiz me on these" }).click();
  await expect(page.getByRole("heading", { name: "What goes in the gap?" })).toBeVisible();
  await page.keyboard.press("1");
  await expect(page.getByRole("button", { name: "Next", exact: true })).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);
  expect(await page.evaluate((width) => document.documentElement.scrollWidth - width, page.viewportSize()!.width)).toBeLessThanOrEqual(0);
  await page.screenshot({ path: `test-results/pictures/grammar-quiz-${test.info().project.name}.png` });
});
