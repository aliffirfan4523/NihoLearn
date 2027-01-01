import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { openSettings } from "../support/settings";

test.beforeEach(async ({ page }) => {
  await signUp(page.request);
  await page.addInitScript(() => localStorage.setItem("niholearn-street-tutorial", "done"));
});

test("the theme plays on the street until it is turned off, and stays off", async ({ page }) => {
  const asked: number[] = [];
  page.on("response", (response) => response.url().endsWith("/music/theme.mp3") && asked.push(response.status()));
  await page.goto("/street");
  const music = page.getByRole("button", { name: "Music" });
  await expect(music).toBeInViewport({ ratio: 1 });
  await expect(music).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => asked.length).toBeGreaterThan(0);
  expect(asked[0]).toBeLessThan(400);
  expect(await axeFailures(page)).toEqual([]);

  await music.click();
  await expect(music).toHaveAttribute("aria-pressed", "false");
  asked.length = 0;
  await page.reload();
  await expect(music).toHaveAttribute("aria-pressed", "false");
  await openSettings(page, "Sound");
  await expect(page.getByRole("switch", { name: "Music" })).not.toBeChecked();
  expect(asked).toEqual([]);
});
