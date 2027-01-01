import { PrismaClient } from "@prisma/client";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { referenceStrokes } from "@/lib/strokes/judge";
import { signUp } from "../support/account";
import { drawWithFinger } from "../support/handwriting";

// A small phone with the browser's own bars showing. What the learner must press has to be on screen without scrolling.
test.use({ viewport: { width: 360, height: 640 } });
test.beforeEach(() => test.skip(test.info().project.name !== "phone", "phones only"));

const prisma = new PrismaClient({
  datasourceUrl: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho",
});
test.afterAll(() => prisma.$disconnect());

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name }).first();

/** Fully on screen, and nothing lies over it. */
async function expectReachable(control: Locator, what: string) {
  await expect(control, what).toBeInViewport({ ratio: 1 });
  const free = await control.evaluate((el) => {
    const box = el.getBoundingClientRect();
    return [0.15, 0.5, 0.85].every((part) => el.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height * part)));
  });
  expect(free, `${what} is covered`).toBe(true);
}

async function learnerWho(page: Page, knows: string[]) {
  const { email } = await signUp(page.request);
  await page.goto("/");
  const user = await prisma.user.findUniqueOrThrow({ where: { email } });
  const last = new Date(Date.now() - 3 * 86_400_000);
  await prisma.reviewItem.createMany({
    data: knows.map((itemId) => ({ userId: user.id, kind: "kana", itemId, stage: 0, createdAt: last, lastReviewedAt: last, learnedAt: last, dueAt: last })),
  });
}

for (const path of [
  "/practice/vocabulary", "/practice/numbers?kind=dates&way=read", "/practice/numbers?kind=counting", "/practice/vocab-cloze", "/practice/listening", "/practice/kanji-quiz", "/practice/everyday",
  "/practice/particles", "/practice/conjugation", "/path/10/check",
]) {
  test(`${path}: every answer and Next are on screen`, async ({ page }) => {
    await signUp(page.request);
    await page.goto(path);
    for (let question = 1; question <= 3; question++) {
      await expect(page.getByText(new RegExp(`^${question} of \\d+$`))).toBeVisible();
      const answers = page.locator("main section button:enabled:not([aria-label])");
      await expect(answers).toHaveCount(4);
      for (const answer of await answers.all()) await expectReachable(answer, `question ${question}`);
      await answers.last().click();
      await expectReachable(button(page, /^Next$/), "Next");
      await button(page, /^Next$/).click();
    }
  });
}

test("a letter can be met, traced and written without scrolling", async ({ page }) => {
  await learnerWho(page, ["hira_a"]);
  const square = page.getByRole("img", { name: /^Writing square/ });
  await page.goto("/lesson");
  await expectReachable(square, "the square");
  await expectReachable(button(page, "Show me"), "Show me");
  await expectReachable(button(page, "I don't remember"), "I don't remember");
  for (const stroke of referenceStrokes("あ")) await drawWithFinger(page, square, stroke);
  await expectReachable(button(page, /^Next$/), "Next");
  await button(page, /^Next$/).click();
  await expectReachable(button(page, /^Trace/), "Trace");
  await button(page, /^Trace/).click();
  await expectReachable(square, "the square");
  await expectReachable(button(page, "Start again"), "Start again");
  await expectReachable(button(page, "Skip tracing"), "Skip tracing");

  await page.goto("/practice/kana");
  await expectReachable(square, "the square");
  await expectReachable(button(page, "Start again"), "Start again");
});

test("games can be started and played without scrolling", async ({ page }) => {
  await signUp(page.request);
  const games: [path: string, controls: (string | RegExp)[]][] = [
    ["/practice/missing-stroke", ["Show me", "Stop"]],
    ["/practice/teach-tama", ["Well done, Tama", "Wrong order", "Wrong direction", "Watch again", "Stop"]],
    ["/practice/pairs", [/^Card 1,/, /^Card 12,/]],
    ["/practice/shiritori", ["Say it", "Help me"]],
    ["/practice/falling-words", ["Pause"]],
    ["/practice/shop-till", ["Put down 10 yen", "Pay"]],
    ["/practice/kana-speed", ["Check", "Skip"]],
    ["/practice/quick-reply", ["Hear the message"]],
    ["/practice/kana-quiz", []],
  ];
  for (const [path, controls] of games) {
    await page.goto(path);
    await expectReachable(button(page, /^Start/), `${path}: Start`);
    await button(page, /^Start/).click();
    for (const name of controls) await expectReachable(button(page, name), `${path}: ${name}`);
  }
  await page.goto("/practice/quick-reply");
  await button(page, /^Start/).click();
  for (const reply of await page.getByRole("region", { name: "Your reply" }).getByRole("button").all()) await expectReachable(reply, "a reply");
});

test("forms and single pages keep their button on screen", async ({ page, browser, baseURL }) => {
  await signUp(page.request);
  await page.goto("/start");
  for (let question = 1; question < 4; question++) {
    for (const choice of await page.getByRole("radiogroup").locator("label").all()) await expectReachable(choice, `/start question ${question}: a choice`);
    await expectReachable(button(page, "Next"), `/start question ${question}`);
    await button(page, "Next").click();
  }
  await expectReachable(button(page, /^Start my/), "/start question 4");
  for (const [path, name] of [["/word", "Knew it"], ["/practice/dictation", "Check"], ["/practice/sentence-scramble", "Check"], ["/path/9/n5_g001", "Try it"], ["/path/6/combined", "Try it"], ["/practice/shadowing?lines=story_tama_me", "Next line"]] as const) {
    await page.goto(path);
    await expectReachable(button(page, name), path);
  }
  const visitor = await (await browser.newContext({ baseURL, viewport: { width: 360, height: 640 } })).newPage();
  for (const [path, name] of [["/login", "Log in"], ["/signup", "Create account"]] as const) {
    await visitor.goto(path);
    await expectReachable(button(visitor, name), path);
  }
  await visitor.context().close();
});
