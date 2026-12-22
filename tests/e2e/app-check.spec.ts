import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

test("a brand-new account can open many pages at the same moment", async ({ playwright, baseURL }) => {
  for (let account = 0; account < 8; account++) {
    const request = await playwright.request.newContext({ baseURL });
    await signUp(request);
    const answers = await Promise.all(
      ["/", "/path", "/kana", "/practice", "/street", "/progress", "/stories", "/settings"].map((path) => request.get(path)),
    );
    expect(answers.map((answer) => answer.status())).toEqual(answers.map(() => 200));
    await request.dispose();
  }
});

test("a long kanji level comes in pages", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/n1/kanji");
  const tiles = page.locator('main li a[href*="/n1/kanji/"]');
  await expect(tiles).toHaveCount(100);
  const first = await tiles.first().getAttribute("href");
  await page.getByRole("link", { name: "Next", exact: true }).click();
  await expect(page.getByText(/^Page 2 of \d+$/)).toBeVisible();
  await expect(tiles.first()).not.toHaveAttribute("href", first!);
  await page.goto("/n1/kanji?page=999");
  await expect(page.getByText(/^Page (\d+) of \1$/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Next", exact: true })).toHaveCount(0);
});
