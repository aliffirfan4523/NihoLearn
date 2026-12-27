import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { drawWithMouse } from "../support/handwriting";
import { referenceStrokes } from "@/lib/strokes/judge";

const prisma = new PrismaClient({
  datasourceUrl: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho",
});
test.afterAll(() => prisma.$disconnect());

async function learner(page: Page) {
  const { email } = await signUp(page.request);
  // The row is made on the first signed-in page.
  await page.goto("/");
  return (await prisma.user.findUniqueOrThrow({ where: { email } })).id;
}

const answer = (userId: string, kind: string, itemId: string, mode: string, correct: boolean, minutesAgo: number) =>
  ({ userId, kind, itemId, mode, correct, createdAt: new Date(Date.now() - minutesAgo * 60_000) });

test("a new learner has nothing to fix", async ({ page }) => {
  await learner(page);
  await page.goto("/practice/mistakes");
  await expect(page.getByRole("heading", { name: "Nothing to fix" })).toBeVisible();
  await page.goto("/practice");
  // Wait past the loading screen, which also has no link and has no heading.
  await expect(page.getByRole("heading", { level: 1, name: "Practice" })).toBeVisible();
  await expect(page.getByRole("link", { name: "My mistakes" })).toHaveCount(0);
  expect(await axeFailures(page)).toEqual([]);
});

test("only what is still being missed is listed and practised", async ({ page }) => {
  const userId = await learner(page);
  const [word, other] = await prisma.vocabulary.findMany({ where: { level: "N5", NOT: { word: { contains: "～" } } }, orderBy: { id: "asc" }, take: 2 });
  await prisma.answer.createMany({
    data: [
      // Missed twice, then right once: still listed.
      answer(userId, "kana", "hira_a", "write", false, 50),
      answer(userId, "kana", "hira_a", "write", false, 40),
      answer(userId, "kana", "hira_a", "write", true, 30),
      // Missed, then right twice: put right.
      answer(userId, "kana", "hira_i", "write", false, 50),
      answer(userId, "kana", "hira_i", "write", true, 40),
      answer(userId, "kana", "hira_i", "write", true, 30),
      // A slip while tracing does not count.
      answer(userId, "kana", "hira_u", "trace", false, 30),
      answer(userId, "word", word.id, "read", false, 20),
      answer(userId, "word", other.id, "read", true, 20),
    ],
  });

  await page.goto("/practice");
  await expect(page.getByText("2 mistakes to put right.")).toBeVisible();
  await page.getByRole("link", { name: "My mistakes" }).click();
  await expect(page.getByRole("heading", { name: "Letters (1)" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Words (1)" })).toBeVisible();
  await expect(page.getByText("Missed 2 times. Right once since, one more to go.")).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);

  await page.getByRole("link", { name: "Practise these 2" }).click();
  for (let question = 1; question <= 2; question++) {
    await expect(page.getByText(`${question} of 2`, { exact: true })).toBeVisible();
    const giveUp = page.locator("main section button:enabled:not([aria-label])");
    const square = page.getByRole("img", { name: /^Writing square/ });
    if (await square.isVisible()) {
      // Three wrong strokes show the answer: written with help, so it counts as missed.
      const show = page.getByRole("button", { name: "Show me" });
      const next = page.getByRole("button", { name: question === 2 ? "See how it went" : "Next", exact: true });
      await show.click();
      for (const stroke of referenceStrokes("あ")) await drawWithMouse(page, square, stroke);
      await next.click();
    } else {
      await giveUp.first().click();
      await page.getByRole("button", { name: question === 2 ? "See how it went" : "Next", exact: true }).click();
    }
  }
  await expect(page.getByRole("heading", { name: /^\d of 2 right$/ })).toBeVisible();
  await page.getByRole("link", { name: "Back to my mistakes" }).last().click();
  // Written with help is a new miss.
  await expect(page.getByText(/^Missed 3 times\./)).toBeVisible();
});

test("a missed grammar gap and a missed sentence come back", async ({ page }) => {
  const userId = await learner(page);
  await page.goto("/practice/grammar");
  // A sentence step also has a "Slower" button, so the choices are picked by their number.
  const options = page.locator('main section button[data-key="1"]:enabled');
  // Which option is right is not known here, so answer until one is missed.
  for (let question = 1; question <= 10; question++) {
    await expect(page.getByText(`${question} of 10`, { exact: true })).toBeVisible();
    await options.first().click();
    if (await page.getByText("Not this one.").isVisible()) break;
    await page.getByRole("button", { name: "Next", exact: true }).click();
  }
  await page.goto("/practice/dictation");
  await page.getByRole("button", { name: "Show me" }).click();
  await expect.poll(() => prisma.answer.count({ where: { userId, kind: { in: ["grammar", "sentence"] }, correct: false } })).toBe(2);
  // Neither is something to review.
  expect(await prisma.reviewItem.count({ where: { userId } })).toBe(0);

  await page.goto("/practice/mistakes");
  await expect(page.getByRole("heading", { name: "Grammar (1)" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Sentences (1)" })).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);
  await page.getByRole("link", { name: "Practise these 2" }).click();
  for (let question = 1; question <= 2; question++) {
    await expect(page.getByText(`${question} of 2`, { exact: true })).toBeVisible();
    await options.first().click();
    await page.getByRole("button", { name: question === 2 ? "See how it went" : "Next", exact: true }).click();
  }
  await expect(page.getByRole("heading", { name: /^\d of 2 right$/ })).toBeVisible();
});
