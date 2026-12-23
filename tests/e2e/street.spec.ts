import { expect, test } from "@playwright/test";
import { inkToPath, type Point } from "@/lib/strokes";
import { referenceStrokes } from "@/lib/strokes/judge";
import { signUp } from "../support/account";
import { drawWithMouse } from "../support/handwriting";

test("writing a row from memory opens its shop, signed in the learner's own hand", async ({ page }) => {
  test.slow();
  await signUp(page.request);
  await page.goto("/street");
  await page.getByRole("button", { name: "Houses", exact: true }).click();
  await expect(page.getByRole("dialog").getByText("Open", { exact: true }).filter({ visible: true })).toHaveCount(0);

  const square = page.getByRole("img", { name: /^Writing square/ });
  for (const letter of "あいうえお") {
    await page.goto(`/kana/${letter}`);
    for (const stroke of referenceStrokes(letter)) await drawWithMouse(page, square, stroke);
    await page.getByRole("button", { name: "Now write it from memory" }).click();
    const saved = page.waitForResponse((r) => r.url().endsWith("/api/reviews/answers") && r.request().postData()!.includes('"write"'));
    for (const stroke of referenceStrokes(letter)) await drawWithMouse(page, square, stroke);
    expect((await saved).ok()).toBe(true);
  }

  await page.goto("/street");
  await page.getByRole("button", { name: "Houses", exact: true }).click();
  await expect(page.getByRole("dialog").getByText("Open", { exact: true }).filter({ visible: true })).toHaveCount(1);
  const { kanaWritings } = (await (await page.request.get("/api/user/data")).json()) as { kanaWritings: { kanaId: string; strokes: Point[][] }[] };
  const い = kanaWritings.find((writing) => writing.kanaId === "hira_i")!;
  for (const stroke of い.strokes) await expect(page.locator(`path[d="${inkToPath(stroke)}"]`).first()).toBeAttached();
});
