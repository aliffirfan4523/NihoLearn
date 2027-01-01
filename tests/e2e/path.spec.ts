import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { getPoint } from "@/lib/path/points";
import { talks as ownTalks } from "@/lib/path/talks";
import { STAGES } from "@/lib/path/stages";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";

const prisma = new PrismaClient({
  datasourceUrl: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho",
});
test.afterAll(() => prisma.$disconnect());

async function learner(page: Page, data: { knowsKana?: boolean } = {}) {
  const { email } = await signUp(page.request);
  await page.goto("/");
  return prisma.user.update({ where: { email }, data });
}

/** Answers the questions on screen, all right or all wrong, from what the database and the lessons say. */
async function answerRound(page: Page, right: boolean, count: number) {
  const words = (await prisma.vocabulary.findMany({ where: { level: "N5" } }))
    .map((w) => ({ word: w.word.split(/;\s*/)[0], meaning: w.meaning.replace(/;\s*/g, ", ") }));
  const questions = STAGES.flatMap((s) => s.patterns).flatMap((id) => getPoint(id)!.questions);
  for (let i = 1; i <= count; i++) {
    await expect(page.getByText(`${i} of ${count}`, { exact: true })).toBeVisible();
    const main = page.locator("main");
    const choices = main.locator("button:enabled:not([aria-label])");
    const labels = await choices.allInnerTexts();
    const squeeze = (value: string) => value.replace(/\s+/g, "");
    // Only the question, without the choices under it.
    const text = squeeze(await main.innerText()).split(squeeze(labels.join("")))[0];
    const isRight = (label: string) => {
      const clean = label.trim();
      // A choice can carry its reading: 名前（なまえ）.
      const written = clean.replace(/（.*）$/, "");
      return questions.some((q) => q.answer === clean && q.text.split("＿").every((part) => text.includes(squeeze(part)))) ||
        words.some((w) => (w.meaning === clean && text.includes(w.word)) || (w.word === written && text.endsWith(`?${squeeze(w.meaning)}`)));
    };
    const at = labels.findIndex((label) => isRight(label) === right);
    expect(at, `an answer to: ${text}`).toBeGreaterThanOrEqual(0);
    await choices.nth(at).click();
    await page.getByRole("button", { name: /^(Next|See|Finish)/ }).click();
  }
}

test("every word on the path is in the word list", async () => {
  const rows = await prisma.vocabulary.findMany({ where: { level: "N5" }, select: { word: true, reading: true } });
  const known = new Set(rows.flatMap((r) => r.word.split(/;\s*/).flatMap((w) => r.reading.split(/;\s*/).map((reading) => `${w}/${reading.replace(/\s*\(.*\)$/, "")}`))));
  expect(STAGES.flatMap((s) => s.words).filter((word) => !known.has(word))).toEqual([]);
  const talks = STAGES.flatMap((s) => s.talk ?? []).filter((id) => !ownTalks.some((t) => t.id === id));
  expect(await prisma.shadowingExercise.count({ where: { id: { in: talks } } })).toBe(talks.length);
});

test("a new learner sees all 32 stages and starts at the first", async ({ page }) => {
  await learner(page);
  await page.getByRole("link", { name: "Stage 1: Your first letters" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Your first letters" })).toBeVisible();
  await page.getByRole("link", { name: "Your path" }).click();
  // The part they are on is open; the three after it are shut until asked for.
  await expect(page.getByRole("heading", { level: 3 })).toHaveCount(8);
  for (const part of await page.locator("main details summary").all()) await part.click();
  await expect(page.getByRole("heading", { level: 3 })).toHaveCount(32);
  await expect(page.getByText("0 of 4 lessons done").or(page.getByText("0 of 3 lessons done"))).toBeVisible();
  await page.getByRole("link", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "a", exact: true })).toBeVisible();
});

test("someone who already uses the app starts where they are, and loses nothing", async ({ page }) => {
  const user = await learner(page);
  const letters = await prisma.kana.findMany({ where: { type: "hiragana", row: { in: ["a", "ka", "sa"] } } });
  const last = new Date(Date.now() - 86_400_000);
  await prisma.reviewItem.createMany({
    data: letters.map((k) => ({ userId: user.id, kind: "kana", itemId: k.id, stage: 2, learnedAt: last, lastReviewedAt: last, createdAt: last, dueAt: new Date(Date.now() + 5 * 86_400_000) })),
  });
  await page.goto("/path");
  await expect(page.getByText("Stage 2 of 32.")).toBeVisible();
  await page.goto("/path/2");
  await expect(page.getByRole("link", { name: /さ し す せ そ/ }).getByRole("img", { name: "Done" })).toBeVisible();
  await page.goto("/lesson");
  await expect(page.getByRole("heading", { level: 1, name: "ta", exact: true })).toBeVisible();
  expect(await prisma.reviewItem.count({ where: { userId: user.id } })).toBe(letters.length);
});

test("a passed check opens the next stage, a failed one does not", async ({ page }) => {
  test.setTimeout(90_000);
  await learner(page, { knowsKana: true });
  await page.goto("/path");
  await expect(page.getByText("Stage 9 of 32.")).toBeVisible();

  await page.goto("/path/9/check");
  await answerRound(page, false, 10);
  await expect(page.getByRole("heading", { name: "0 of 10 right" })).toBeVisible();
  await expect(page.getByText("You need 8 right.")).toBeVisible();
  await page.goto("/path");
  await expect(page.getByText("Stage 9 of 32.")).toBeVisible();

  await page.goto("/path/9/check");
  await page.route("**/api/path", (route) => route.abort(), { times: 1 });
  await answerRound(page, true, 10);
  await expect(page.getByRole("heading", { name: "10 of 10 right" })).toBeVisible();
  await expect(page.getByText("That did not save.")).toBeVisible();
  await page.getByRole("button", { name: "Save again" }).click();
  await expect(page.getByText("Stage 9 is done.")).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);
  await page.getByRole("link", { name: "Go to stage 10" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Order food" })).toBeVisible();
  await page.goto("/path");
  await expect(page.getByText("Stage 10 of 32.")).toBeVisible();
});

test("a pattern lesson is ticked off once its questions are answered", async ({ page }) => {
  await learner(page, { knowsKana: true });
  await page.goto("/path/9/n5_g001");
  if (test.info().project.name === "phone") await page.getByRole("button", { name: "Try it" }).click();
  await answerRound(page, true, Math.min(3, getPoint("n5_g001")!.questions.length));
  await expect(page.getByRole("link", { name: "Next lesson" })).toBeVisible();
  await page.getByRole("link", { name: "Back to stage 9" }).last().click();
  await expect(page.locator('a[href="/path/9/n5_g001"]').getByRole("img", { name: "Done" })).toBeVisible();
});

test("the daily lesson teaches the words of the current stage", async ({ page }) => {
  await learner(page, { knowsKana: true });
  await page.goto("/lesson");
  await expect(page.getByRole("heading", { level: 1, name: /私|わたし/ })).toBeVisible();
});

test("only real lessons can be saved", async ({ page }) => {
  await learner(page);
  for (const data of [{}, { stage: 33, part: "check" }, { stage: 1, part: "combined" }, { stage: 9, part: "talk_teru" }, { stage: "1", part: "check" }]) {
    expect((await page.request.post("/api/path", { data })).status(), JSON.stringify(data)).toBe(400);
  }
});
