import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

test("a quiz can be answered with the number keys", async ({ page, isMobile }) => {
  test.skip(isMobile, "For keyboards");
  await signUp(page.request);
  await page.goto("/practice/vocab-cloze");
  const answers = page.locator("button[data-key]");
  await expect(answers).toHaveCount(4);
  // The keys work once the page has come alive.
  await page.waitForLoadState("networkidle");
  await page.keyboard.press("2");
  await expect(answers.nth(1)).toBeDisabled();
  await expect(page.getByRole("button", { name: "Next" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText(/^2 of \d+$/)).toBeVisible();
  await page.screenshot({ path: "test-results/pictures/keys.png" });
});

test("with a keyboard, the focus follows from one question to the next", async ({ page, isMobile }) => {
  test.skip(isMobile, "For keyboards");
  await signUp(page.request);
  await page.goto("/practice/grammar");
  const answers = page.locator("button[data-key]");
  await expect(answers.first()).toBeVisible();
  await page.waitForLoadState("networkidle");
  await page.keyboard.press("1");
  await page.keyboard.press("Enter");
  await expect(page.getByText(/^2 of \d+$/)).toBeVisible();
  await expect(page.locator("section h2")).toBeFocused();
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => !!document.activeElement?.closest("section"))).toBe(true);

  await page.goto("/practice/dictation");
  const box = page.getByRole("textbox", { name: "What did you hear?" });
  await box.fill("neko");
  await page.getByRole("button", { name: "Show me" }).press("Enter");
  await page.getByRole("button", { name: "Next sentence" }).press("Enter");
  await expect(box).toBeFocused();

  await page.goto("/read");
  await page.getByLabel("Japanese to read").fill("今日はいい天気ですね。");
  await page.getByRole("button", { name: "Read it" }).press("Enter");
  const word = page.getByRole("region", { name: "Your text" }).getByRole("button").first();
  await word.press("Enter");
  await expect(page.getByRole("region", { name: "Word", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(word).toBeFocused();
});

test("the town takes the keys at once, and leaves the app's hidden menu out of reach", async ({ page, isMobile }) => {
  test.skip(isMobile, "For keyboards");
  await signUp(page.request);
  await page.context().clearCookies({ name: "niholearn-new-town" });
  await page.goto("/street?house=bath");
  const town = page.frameLocator("iframe[title='Your town']");
  await expect(town.getByRole("application", { name: /^A town seen from above/ })).toBeFocused({ timeout: 30_000 });
  // Escape closes Tama's welcome, and then what is within reach is said.
  await page.keyboard.press("Escape");
  await expect(town.locator("#near-said")).toHaveText(/Press E\.$/);
  await expect(page.locator("nav").first()).toHaveJSProperty("inert", true);
});
