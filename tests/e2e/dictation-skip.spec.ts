import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";

test("a sentence that can't be made out can be shown and passed", async ({ page }) => {
  await signUp(page.request);
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/practice/dictation");
  await expect(page.getByRole("button", { name: "Show me" })).toBeInViewport();
  await page.screenshot({ path: `test-results/pictures/dictation-${test.info().project.name}.png` });
  await page.getByRole("button", { name: "Show me" }).click();
  await expect(page.getByText("Here is the sentence")).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);
  await page.getByRole("button", { name: "Next sentence" }).click();
  await expect(page.getByRole("button", { name: "Show me" })).toBeVisible();
});
