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
