import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

test("someone who passed N4 is not treated as a beginner", async ({ page }) => {
  await signUp(page.request);
  expect((await page.request.post("/api/user/customize", { data: { japaneseLevel: "Passed N4", knowsKana: true, studyWay: "steady" } })).ok()).toBe(true);

  await page.goto("/progress");
  for (const [name, total] of [["Hiragana", 46], ["N5 kanji", 80]] as const) {
    await expect(page.getByRole("progressbar", { name })).toHaveAttribute("aria-valuenow", String(total));
  }
  await expect(page.getByRole("progressbar", { name: "N3 words" })).toHaveAttribute("aria-valuenow", "0");

  // Each drill opens at the next level up.
  for (const path of ["/practice/dictation", "/practice/vocabulary", "/practice/kanji-quiz", "/practice/listening"]) {
    await page.goto(path);
    await expect(page.locator("a[aria-current]").filter({ hasText: /^N3$/ })).toBeVisible();
  }

  await page.goto("/practice/kana");
  await expect(page.getByRole("img", { name: /^Writing square/ })).toBeVisible();
});

test("a beginner's drills still open at N5", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/practice/listening");
  await expect(page.locator("a[aria-current]").filter({ hasText: /^Words$/ })).toBeVisible();
  await page.goto("/practice/kana");
  await expect(page.getByRole("heading", { name: "No letters to practise yet" })).toBeVisible();
});
