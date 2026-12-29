import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import n5 from "@/lib/data/kanji-strokes/n5.json";
import { kanaPaths } from "@/lib/strokes";
import { referenceStrokes } from "@/lib/strokes/judge";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { drawWithFinger, drawWithMouse } from "../support/handwriting";

const prisma = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho" });
test.afterAll(() => prisma.$disconnect());

const PATHS: Record<string, string[]> = { ...(n5 as Record<string, string[]>), ...kanaPaths };

/** What Tama really wrote, read off the page. */
async function readPage(page: Page) {
  const strokes = await page.getByTestId("tama-stroke").evaluateAll((paths) =>
    paths.map((p) => ({ d: p.getAttribute("d")!, glyph: Number(p.getAttribute("data-glyph")), stroke: Number(p.getAttribute("data-stroke")), backwards: p.hasAttribute("data-backwards") })),
  );
  const glyphs = [...new Set(strokes.map((s) => s.glyph))].map((glyph) => strokes.filter((s) => s.glyph === glyph));
  const characters = glyphs.map((own) => Object.entries(PATHS).find(([, all]) => all.length === own.length && own.every((s) => all[s.stroke] === s.d))![0]);
  const swapped = glyphs.findIndex((own) => own.some((s, i) => s.stroke !== i));
  const turned = glyphs.findIndex((own) => own.some((s) => s.backwards));
  const label = turned >= 0 ? "Wrong direction" : swapped >= 0 ? "Wrong order" : "Well done, Tama";
  return { characters, slipped: characters[Math.max(turned, swapped, 0)], label };
}

/** Marks every page of one round correctly, writing the letter out whenever Tama got it wrong. */
async function playRound(page: Page) {
  const seen: string[] = [];
  let shown = 0;
  for (;;) {
    const { characters, slipped, label } = await readPage(page);
    seen.push(characters.join(""));
    await page.getByRole("button", { name: label }).click();
    await expect(page.getByText("You got it, sensei.")).toBeVisible();
    if (seen.length === 1) expect(await axeFailures(page)).toEqual([]);
    if (label !== "Well done, Tama") {
      await page.getByRole("button", { name: "Show Tama how" }).click();
      const square = page.getByRole("img", { name: /^Writing square/ });
      for (const name of ["Show me", "Start again", "Skip"]) await expect(page.getByRole("button", { name })).toBeInViewport({ ratio: 1 });
      for (const stroke of referenceStrokes(slipped, PATHS[slipped])) await (test.info().project.name === "phone" ? drawWithFinger : drawWithMouse)(page, square, stroke);
      await expect(page.getByText("Now I know. Thank you.")).toBeVisible();
      shown++;
    }
    const last = page.getByRole("button", { name: "See your score" });
    if (await last.isVisible()) {
      await last.click();
      return { seen, shown };
    }
    await page.getByRole("button", { name: "Next", exact: true }).click();
  }
}

async function start(page: Page, address: string) {
  await page.setViewportSize(test.info().project.name === "phone" ? { width: 360, height: 640 } : { width: 1366, height: 650 });
  await page.goto(address);
  await page.getByRole("button", { name: "Start marking" }).click();
}

test("a round can be marked, Tama can be shown how, and the best score is kept", async ({ page }) => {
  test.setTimeout(120_000);
  await signUp(page.request);
  await start(page, "/practice/teach-tama?stage=1");
  const { seen, shown } = await playRound(page);
  expect(shown).toBeGreaterThan(0);
  await expect(page.getByRole("heading", { name: `${seen.length} of ${seen.length} marked right` })).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);
  await page.waitForLoadState("networkidle");
  await page.goto("/practice/teach-tama?stage=1");
  await expect(page.getByText(`Your best: ${seen.length} marked right`)).toBeVisible();
});

test("learned words and kanji are written too", async ({ page }) => {
  test.setTimeout(150_000);
  const user = await signUp(page.request);
  await page.goto("/practice"); // the first page makes the learner's own record
  const { id: userId } = await prisma.user.findUniqueOrThrow({ where: { email: user.email } });
  for (const kanjiId of ["山", "川", "人"]) await prisma.kanjiProgress.create({ data: { userId, kanjiId, level: "n5", status: "learning" } });
  await start(page, "/practice/teach-tama");
  const { seen } = await playRound(page);
  expect(seen.filter((text) => ["山", "川", "人"].includes(text)).length).toBeGreaterThan(0);
  expect(seen.filter((text) => [...text].length > 1).length).toBeGreaterThan(0);
  await expect(page.getByRole("heading", { name: `${seen.length} of ${seen.length} marked right` })).toBeVisible();
});
