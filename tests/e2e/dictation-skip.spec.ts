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

test("ten sentences, answered in English letters, and then ten more", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/practice/dictation?level=N1");
  const box = page.getByRole("textbox", { name: "What did you hear?" });
  await box.fill("wrong");
  await page.getByRole("button", { name: "Check" }).click();
  await expect(page.getByText("Compare it with the sentence")).toBeVisible();
  await page.getByRole("button", { name: "Next sentence" }).click();
  for (let i = 0; i < 9; i++) {
    await page.getByRole("button", { name: "Show me" }).click();
    await page.getByRole("button", { name: i === 8 ? "See how it went" : "Next sentence" }).click();
  }
  await expect(page.getByRole("button", { name: /again/i })).toBeVisible();
  await page.getByRole("button", { name: /again/i }).click();
  await expect(box).toHaveValue("");
});
