import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";

test("the numbers page shows how each thing is said when asked", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/practice/numbers?kind=counting");
  const said = page.getByText("いっぴき", { exact: true });
  await expect(said.last()).toBeHidden();
  await page.getByText("How they are said").click();
  await expect(page.getByRole("region", { name: /^匹/ }).getByText("いっぴき")).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);
  for (const kind of ["numbers", "time", "dates", "counting"]) {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto(`/practice/numbers?kind=${kind}`);
    await page.getByText("How they are said").click();
    expect(await page.evaluate((width) => document.documentElement.scrollWidth - width, page.viewportSize()!.width), kind).toBeLessThanOrEqual(0);
    await page.screenshot({ path: `test-results/pictures/numbers-${kind}-${test.info().project.name}.png`, fullPage: true });
  }
});
