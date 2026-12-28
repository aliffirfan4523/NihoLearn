import { expect, test, type Page } from "@playwright/test";
import { kanaPaths } from "@/lib/strokes";
import { referenceStrokes } from "@/lib/strokes/judge";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { drawWithFinger, drawWithMouse } from "../support/handwriting";

test.beforeEach(({ page }) => signUp(page.request).then(() => undefined));

/** What Tama really wrote, read off the page. */
async function readPage(page: Page) {
  const strokes = await page.getByTestId("tama-stroke").evaluateAll((paths) =>
    paths.map((p) => ({ d: p.getAttribute("d")!, stroke: Number(p.getAttribute("data-stroke")), backwards: p.hasAttribute("data-backwards") })),
  );
  const [character] = Object.entries(kanaPaths).find(([, all]) => all.length === strokes.length && strokes.every((s) => all[s.stroke] === s.d))!;
  const label = strokes.some((s) => s.backwards) ? "Wrong direction" : strokes.some((s, i) => s.stroke !== i) ? "Wrong order" : "Well done, Tama";
  return { character, label };
}

test("a round can be marked, Tama can be shown how, and the best score is kept", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize(test.info().project.name === "phone" ? { width: 360, height: 640 } : { width: 1366, height: 650 });
  await page.goto("/practice/teach-tama?stage=1");
  await page.getByRole("button", { name: "Start marking" }).click();
  let shown = 0;
  let asked = 0;
  for (;;) {
    const { character, label } = await readPage(page);
    asked++;
    await page.getByRole("button", { name: label }).click();
    await expect(page.getByText("You got it, sensei.")).toBeVisible();
    if (asked === 1) expect(await axeFailures(page)).toEqual([]);
    if (label !== "Well done, Tama") {
      await page.getByRole("button", { name: "Show Tama how" }).click();
      const square = page.getByRole("img", { name: /^Writing square/ });
      for (const name of ["Show me", "Start again", "Skip"]) await expect(page.getByRole("button", { name })).toBeInViewport({ ratio: 1 });
      for (const stroke of referenceStrokes(character)) await (test.info().project.name === "phone" ? drawWithFinger : drawWithMouse)(page, square, stroke);
      await expect(page.getByText("Now I know. Thank you.")).toBeVisible();
      shown++;
    }
    const last = page.getByRole("button", { name: "See your score" });
    if (await last.isVisible()) {
      await last.click();
      break;
    }
    await page.getByRole("button", { name: "Next letter" }).click();
  }
  expect(shown).toBeGreaterThan(0);
  await expect(page.getByRole("heading", { name: `${asked} of ${asked} marked right` })).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);
  await page.waitForLoadState("networkidle");
  await page.goto("/practice/teach-tama?stage=1");
  await expect(page.getByText(`Your best: ${asked} marked right`)).toBeVisible();
});
