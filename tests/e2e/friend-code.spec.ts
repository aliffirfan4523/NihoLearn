import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

test("the whole friend code shows on a narrow phone", async ({ page }) => {
  await signUp(page.request);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/friends");
  const code = (await page.locator("[data-code]").boundingBox())!;
  const button = (await page.getByRole("button", { name: "Copy code" }).boundingBox())!;
  // Either the button sits under the code or clear to its right.
  expect(button.y >= code.y + code.height || button.x >= code.x + code.width).toBe(true);
  expect(await page.locator("[data-code]").evaluate((e) => e.scrollWidth - e.parentElement!.clientWidth)).toBeLessThanOrEqual(0);
  await page.screenshot({ path: `test-results/pictures/friend-code-${test.info().project.name}.png`, fullPage: true });
});
