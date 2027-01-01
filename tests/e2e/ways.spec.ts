import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { signUp } from "../support/account";

async function check(page: Page, name: string) {
  await page.waitForTimeout(400);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
  expect(await page.evaluate((width) => document.documentElement.scrollWidth - width, page.viewportSize()!.width)).toBeLessThanOrEqual(0);
  await page.screenshot({ path: `test-results/pictures/ways-${name}-${test.info().project.name}.png` });
}

const back = async (page: Page) => {
  await page.goto("/kana/ways?row=a");
  await expect(page.getByRole("heading", { level: 1, name: "Six ways to learn" })).toBeVisible();
};

test("a row can be learned in ways other than writing", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/kana");
  await page.getByRole("link", { name: "Six ways to learn" }).click();
  await expect(page.getByRole("button", { name: "a row", exact: true })).toHaveAttribute("aria-pressed", "true");
  for (const name of ["Write", "Read", "Listen", "Say it", "Tell apart", "Build a word"]) await expect(page.getByText(name, { exact: true })).toBeVisible();
  await check(page, "picker");

  await page.getByRole("button", { name: /^Read/ }).click();
  const letter = page.locator("h2 + p[lang=ja]");
  const sounds: Record<string, string> = { あ: "a", い: "i", う: "u", え: "e", お: "o" };
  const box = page.getByLabel("Its sound, in our letters");
  await box.fill(sounds[(await letter.textContent())!]);
  await box.press("Enter");
  await expect(page.getByText("Right.")).toBeVisible();
  await check(page, "read");

  await back(page);
  await page.getByRole("button", { name: /^Listen/ }).click();
  await expect(page.getByRole("heading", { name: "Which one did you hear?" })).toBeVisible();
  await check(page, "listen");

  await back(page);
  await page.getByRole("button", { name: /^Say it/ }).click();
  await page.getByRole("button", { name: "Hear it", exact: true }).click();
  await page.getByRole("button", { name: "I had it" }).click();
  await expect(page.getByRole("button", { name: "Next", exact: true })).toBeVisible();
  await check(page, "say");

  await back(page);
  await page.getByRole("button", { name: /^Tell apart/ }).click();
  await expect(page.getByRole("heading", { name: /^Which one is/ })).toBeVisible();
  await check(page, "apart");

  await back(page);
  await page.getByRole("button", { name: /^Build a word/ }).click();
  await expect(page.getByRole("heading", { name: "Build the word you hear" })).toBeVisible();
  const next = page.getByRole("button", { name: /^(Next|See how it went)$/ });
  while (!(await next.isVisible())) await page.locator('main button[lang="ja"]:not([aria-label]):enabled').first().click();
  await check(page, "word");

  await page.getByRole("link", { name: "Back to hiragana" }).click();
  await page.goto("/kana/%E3%81%AC");
  await page.getByRole("link", { name: "Six ways to learn this row" }).click();
  await expect(page.getByRole("button", { name: "na row", exact: true })).toHaveAttribute("aria-pressed", "true");
});
