import { expect, test } from "@playwright/test";
import { referenceStrokes } from "@/lib/strokes/judge";
import { signUp } from "../support/account";
import { drawWithFinger, drawWithMouse } from "../support/handwriting";
import { openSettings } from "../support/settings";

const い = referenceStrokes("い");

test("with any order chosen, a letter can be written last stroke first and backwards", async ({ page }) => {
  await signUp(page.request);
  await openSettings(page, "Writing");
  await page.getByRole("group", { name: "Stroke order" }).getByRole("button", { name: "Any order" }).click();
  await page.evaluate(() => localStorage.getItem("niholearn-storage"));
  await page.context().clearCookies();
  await page.goto("/");
  await page.getByRole("button", { name: "Write い" }).click();
  const square = page.getByRole("img", { name: /^Writing square/ });
  const status = page.getByRole("status");
  await expect(status).toContainText("any order");

  const draw = test.info().project.name === "phone" ? drawWithFinger : drawWithMouse;
  for (const stroke of [...い].reverse()) await draw(page, square, [...stroke].reverse());
  await expect(status).toContainText("You wrote い (i). Every stroke is right.");
  await page.screenshot({ path: `test-results/pictures/any-order-${test.info().project.name}.png` });

  await page.getByRole("button", { name: "Now write it from memory" }).click();
  for (const stroke of [...い].reverse()) await draw(page, square, stroke);
  await expect(status).toContainText("You wrote い (i). Every stroke is right.");
});
