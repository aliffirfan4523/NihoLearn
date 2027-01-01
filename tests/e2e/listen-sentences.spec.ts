import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";

test("a learner hears a whole sentence and picks what it meant", async ({ page }) => {
  await signUp(page.request);
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/practice/listening");
  await page.getByRole("link", { name: "N4", exact: true }).click();
  await expect(page.getByRole("heading", { name: "What did it mean?" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Slower" })).toBeInViewport();
  await expect(page.getByRole("link", { name: "N4", exact: true })).toHaveAttribute("aria-current", "page");
  await page.screenshot({ path: `test-results/pictures/listen-${test.info().project.name}.png` });
  await page.keyboard.press("1");
  await expect(page.getByRole("button", { name: "Next", exact: true })).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);
  expect(await page.evaluate((width) => document.documentElement.scrollWidth - width, page.viewportSize()!.width)).toBeLessThanOrEqual(0);
  await page.screenshot({ path: `test-results/pictures/listen-after-${test.info().project.name}.png` });
});
