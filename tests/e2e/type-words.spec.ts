import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

test("a missed word can be retyped, and counts only on moving on", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/practice/vocabulary?level=n5&way=type");
  const box = page.getByRole("textbox", { name: "The word, in kana or English letters" });
  await box.fill("zzz");
  await page.getByRole("button", { name: "Check" }).click();
  await page.getByRole("button", { name: "I mistyped" }).click();
  await expect(box).toBeEditable();
  await page.getByRole("button", { name: "I don't know" }).click();
  // Giving up is not a typing slip.
  await expect(page.getByRole("button", { name: "I mistyped" })).toHaveCount(0);
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("progressbar", { name: "Question" })).toHaveAttribute("aria-valuenow", "2");
});

test("a kanji page leads to a round of its look-alikes", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/n5/kanji/右");
  await expect(page.getByRole("heading", { name: "Easy to mix up with" })).toBeVisible();
  await page.getByRole("link", { name: "Practise look-alikes" }).click();
  await expect(page.getByRole("heading", { name: "Look closely. Which kanji means this?" })).toBeVisible();
});

test("a slip in dictation can be retyped", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/practice/dictation");
  const box = page.getByRole("textbox");
  await box.fill("zzz");
  await page.getByRole("button", { name: "Check" }).click();
  await page.getByRole("button", { name: "I mistyped" }).click();
  await expect(box).toBeEditable();
  await expect(page.getByRole("button", { name: "Check" })).toBeVisible();
});
