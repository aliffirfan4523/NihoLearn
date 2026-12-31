import AxeBuilder from "@axe-core/playwright";
import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { signUp } from "../support/account";
import { matchPairs } from "../support/drills";

const DAY = 86_400_000;
const LEARNT = ["a", "i", "u", "e", "o", "ka", "ki", "ku", "ke", "ko"];
const prisma = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho" });
test.afterAll(() => prisma.$disconnect());

/** Accessible, nothing off the side, and a picture to look at. */
async function check(page: Page, name: string) {
  await page.waitForTimeout(500);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
  expect(await page.evaluate((width) => document.documentElement.scrollWidth - width, page.viewportSize()!.width)).toBeLessThanOrEqual(0);
  await page.screenshot({ path: `test-results/pictures/use-${name}-${test.info().project.name}.png` });
}

async function learner(page: Page, due: boolean) {
  const { email } = await signUp(page.request);
  await page.goto("/");
  const user = await prisma.user.findUniqueOrThrow({ where: { email } });
  const last = new Date(Date.now() - 3 * DAY);
  await prisma.reviewItem.createMany({
    data: LEARNT.map((r) => ({
      userId: user.id, kind: "kana", itemId: `hira_${r}`, stage: 2, createdAt: last, lastReviewedAt: last, learnedAt: last,
      dueAt: new Date(Date.now() + (due ? -DAY : 5 * DAY)),
    })),
  });
  return user.id;
}

/** Answers whatever question is up, and takes a picture of each kind the first time. */
async function answerAll(page: Page, seen: Set<string>, done: () => Promise<boolean>) {
  const next = page.getByRole("button", { name: /^(Next|See how it went)$/ });
  while (!(await done())) {
    const question = await page.locator("main h2").first().innerText();
    const kind = question.startsWith("Which one is") ? "apart" : question.split(/[ ,]/)[0].toLowerCase();
    const first = !seen.has(kind);
    seen.add(kind);
    if (question === "Tap the pairs") {
      if (first) await check(page, "match");
      await matchPairs(page);
    } else if (question.startsWith("Read the word")) {
      if (first) await check(page, "read-word");
      await page.getByRole("button", { name: "I don't know" }).click();
    } else if (question === "Type how it sounds") {
      await page.getByRole("button", { name: "I don't know" }).click();
    } else if (question === "Say it out loud") {
      await page.getByRole("button", { name: "Hear it", exact: true }).click();
      await page.getByRole("button", { name: "I had it" }).click();
    } else if (question === "Build the word you hear") {
      while (!(await next.isVisible())) await page.locator('main button[lang="ja"]:not([aria-label]):enabled').first().click();
    } else {
      await page.locator("main button[data-key]").first().click();
    }
    if (first) await check(page, `${kind}-answered`);
    await next.click();
  }
}

test("a new word is matched, chosen and built, and the word test uses the letters learnt", async ({ page }) => {
  test.setTimeout(90_000);
  await learner(page, false);
  await page.goto("/practice/word-test");
  await expect(page.getByRole("heading", { level: 1, name: "Word test" })).toBeVisible();
  const seen = new Set<string>();
  const summary = page.getByRole("heading", { name: /of 10 right$/ });
  await answerAll(page, seen, () => summary.isVisible());
  await check(page, "test-summary");
  expect([...seen].sort()).toEqual(["build", "read", "what"]);
});

test("a day of reviews ends with the letters put to use, and offers the tests", async ({ page }) => {
  test.setTimeout(150_000);
  await learner(page, true);
  await page.goto("/lesson?stage=1&words=1");
  await expect(page.getByText(/New word 1 of/)).toBeVisible();
  const next = page.getByRole("button", { name: "Next", exact: true });
  while (!(await page.getByText(/^Practice 1 of/).isVisible())) await next.click();
  const seen = new Set<string>();
  const practice = page.getByText(/^Practice \d+ of \d+$/);
  await answerAll(page, seen, async () => !(await practice.isVisible()));
  expect([...seen].sort()).toEqual(["build", "tap", "what", "which"]);

  const show = page.getByRole("button", { name: "Show the answer" });
  while (await show.isVisible()) {
    await show.click();
    await page.getByRole("button", { name: "Knew it" }).click();
    await page.waitForTimeout(100);
  }
  await expect(page.getByRole("heading", { name: "Use what you know" })).toBeVisible();
  await check(page, "done");

  await page.getByRole("link", { name: "Speed test" }).click();
  await expect(page.getByRole("button", { name: "Words", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Start 60 seconds" }).click();
  await check(page, "speed-word");
  await page.getByRole("button", { name: "Skip" }).click();
  await expect(page.getByRole("status").filter({ hasText: " is " })).toBeVisible();
});

test("a word typed by its sound moves the speed test on", async ({ page }) => {
  await learner(page, false);
  await page.goto("/practice/kana-speed?pick=words");
  await page.getByRole("button", { name: "Start 60 seconds" }).click();
  const word = await page.locator("form p[lang=ja]").innerText();
  const SOUND: Record<string, string> = Object.fromEntries([..."あいうえおかきくけこ"].map((c, i) => [c, LEARNT[i]]));
  await page.getByLabel("How do you say it?").pressSequentially([...word].map((c) => SOUND[c]).join(""));
  await expect(page.getByText("1 right")).toBeVisible();
});

test("new kanji are matched, picked and read before they are written from memory", async ({ page }) => {
  test.setTimeout(150_000);
  await signUp(page.request);
  await page.goto("/lesson?kanji=n5&set=1");
  const practice = page.getByText(/^Practice \d+ of \d+$/);
  for (let i = 0; i < 5; i++) {
    await page.getByRole("button", { name: /^Trace / }).click();
    await page.getByRole("button", { name: "Skip tracing" }).click();
  }
  await expect(practice).toBeVisible();
  const seen = new Set<string>();
  await answerAll(page, seen, async () => !(await practice.isVisible()));
  expect([...seen].sort()).toEqual(["how", "look", "tap", "what"]);
  await expect(page.getByText(/^From memory 1 of 5$/)).toBeVisible();
});
