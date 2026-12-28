import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";

test("the Kanji section teaches five kanji from the Learn keys", async ({ page }, { project }) => {
  if (project.name === "phone") await page.setViewportSize({ width: 360, height: 640 });
  await signUp(page.request);
  await page.goto("/path");
  await page.getByRole("navigation", { name: "Ways to learn" }).getByRole("link", { name: "Kanji" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Kanji" })).toBeVisible();
  const start = page.getByRole("link", { name: /^Learn \S{5}$/ });
  await expect(start).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("heading", { level: 2, name: /^Set / })).toHaveCount(10);
  expect(await axeFailures(page)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);

  await start.click();
  await expect(page).toHaveURL(/\/lesson\?kanji=n5&set=1/);
  await expect(page.getByRole("button", { name: /^Trace/ })).toBeVisible();
});

test("a level can be chosen, and a long one has pages", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/kanji?level=n1");
  await expect(page.getByRole("link", { name: "N1", exact: true })).toHaveAttribute("aria-current", "page");
  await page.getByRole("link", { name: "Next" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Set 11" })).toBeVisible();
});

test("a set that does not exist is not found", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/lesson?kanji=n5&set=999");
  await expect(page.getByRole("heading", { name: "There is no page here" })).toBeVisible();
});
