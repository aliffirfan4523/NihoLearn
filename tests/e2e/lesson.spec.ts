import AxeBuilder from "@axe-core/playwright";
import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { referenceStrokes } from "@/lib/strokes/judge";
import strokes from "@/lib/data/kanji-strokes/n5.json";
import { signUp } from "../support/account";
import { passDrills } from "../support/drills";
import { drawWithFinger, drawWithMouse } from "../support/handwriting";
import { openSettings } from "../support/settings";

const VOWELS = [["a", "あ"], ["i", "い"], ["u", "う"], ["e", "え"], ["o", "お"]] as const;
const DAY = 86_400_000;

const prisma = new PrismaClient({
  datasourceUrl: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho",
});
test.afterAll(() => prisma.$disconnect());

const square = (page: Page) => page.getByRole("img", { name: /^Writing square/ });

async function draw(page: Page, character: string, paths?: string[]) {
  const byFinger = test.info().project.name === "phone";
  for (const stroke of referenceStrokes(character, paths)) await (byFinger ? drawWithFinger : drawWithMouse)(page, square(page), stroke);
}

async function writeFromMemory(page: Page, romaji: string, character: string) {
  await expect(page.getByRole("heading", { level: 1, name: romaji, exact: true })).toBeVisible();
  await draw(page, character);
  await page.getByRole("button", { name: "Next", exact: true }).click();
}

async function expectAccessible(page: Page) {
  // Let entrance animations finish, so colours are measured at rest.
  await page.waitForTimeout(400);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
  expect(await page.evaluate((width) => document.documentElement.scrollWidth - width, page.viewportSize()!.width)).toBeLessThanOrEqual(0);
}

const picture = (page: Page, name: string) =>
  page.screenshot({ path: `test-results/pictures/${name}-${test.info().project.name}.png`, fullPage: true });

/** Signs up, and gives the learner letters that are due. */
async function learnerWithDue(page: Page, itemIds: string[], extra: { stage?: number; daysAgo?: number } = {}) {
  const { email } = await signUp(page.request);
  await page.goto("/");
  const user = await prisma.user.findUniqueOrThrow({ where: { email } });
  const last = new Date(Date.now() - (extra.daysAgo ?? 3) * DAY);
  await prisma.reviewItem.createMany({
    data: itemIds.map((itemId) => ({
      userId: user.id, kind: "kana", itemId, stage: extra.stage ?? 0, createdAt: last, lastReviewedAt: last, learnedAt: last,
      dueAt: new Date(last.getTime() + DAY),
    })),
  });
  return user.id;
}

/** Takes the rest of the start questions as they are and starts the lesson. */
async function finishStart(page: Page) {
  const start = page.getByRole("button", { name: /^Start my/ });
  const next = page.getByRole("button", { name: "Next", exact: true });
  while (!(await start.isVisible())) await next.click();
  await start.click();
}

test("a new learner reaches the first letter after the start questions, and finishes a lesson", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/signup");
  await expect(page.getByText(/robot/i)).toHaveCount(0);
  await expectAccessible(page);
  await picture(page, "signup");
  await page.getByLabel("Email").fill(`${crypto.randomUUID()}@example.test`);
  await page.getByLabel(/^Password/).fill("correct-horse");
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(page.getByRole("heading", { name: "What can you read today?" })).toBeVisible();
  await expectAccessible(page);
  await picture(page, "start");
  for (const [n, question] of ["Why are you learning?", "How hard do you want it?", "How much new a day?"].entries()) {
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await expect(page.getByRole("heading", { name: question })).toBeVisible();
    await expectAccessible(page);
    await picture(page, `start-${n + 2}`);
  }
  await page.getByRole("button", { name: "Start my first lesson" }).click();

  for (const [romaji, character] of VOWELS) {
    await expect(page.getByRole("heading", { level: 1, name: romaji, exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Remember it" })).toBeVisible();
    if (romaji === "a") { await expectAccessible(page); await picture(page, "meet"); }
    await page.getByRole("button", { name: `Trace ${character}` }).click();
    if (romaji === "a") { await expectAccessible(page); await picture(page, "trace"); }
    await draw(page, character);
    await page.getByRole("button", { name: "Next", exact: true }).click();
  }
  await passDrills(page);
  for (const [romaji, character] of VOWELS.slice(0, 4)) await writeFromMemory(page, romaji, character);
  await expect(page.getByText("Write from memory, in hiragana")).toBeVisible();
  await page.getByRole("button", { name: "I don't remember" }).click();
  await expect(page.getByRole("heading", { name: "Trace お" })).toBeVisible();
  await page.getByRole("button", { name: "Skip tracing" }).click();

  await expect(page.getByRole("heading", { name: "You wrote 4 of 5 new letters from memory" })).toBeVisible();
  await expect(page.getByText("お comes back tomorrow.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Practise お now" })).toBeVisible();
  await expect(page.getByText("Tomorrow: 5 reviews, about 1 minute.")).toBeVisible();
  await page.waitForTimeout(1500);
  await expectAccessible(page);
  await picture(page, "done");

  await page.getByRole("link", { name: "Finish" }).click();
  await expect(page.getByRole("heading", { name: "Nothing is due" })).toBeVisible();
  await expect(page.getByText("Your next review is tomorrow.")).toBeVisible();
  await expect(page.getByText("Write 1 more letter from memory to open it.")).toBeVisible();
  await expectAccessible(page);
  await picture(page, "today-nothing-due");

  await page.getByRole("link", { name: "Learn five letters" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "ka", exact: true })).toBeVisible();
});

test("Today shows what is due, and a miss brings a letter back tomorrow", async ({ page }) => {
  // Due two days ago: the missed days cost nothing.
  const userId = await learnerWithDue(page, ["hira_a", "hira_i"], { stage: 2, daysAgo: 9 });
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "2 letters are due, then 5 new ones" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Word of the day" })).toBeVisible();
  await expectAccessible(page);
  await picture(page, "today");

  await page.getByRole("link", { name: "Start today's lesson" }).click();
  await expect(page.getByText("Review 1 of 2")).toBeVisible();
  await expect(page.getByText("Last seen 9 days ago")).toBeVisible();
  // The answer must not be on the page, or in the square's spoken name.
  expect(await page.locator("main").ariaSnapshot()).not.toContain("あ");
  await expectAccessible(page);
  await picture(page, "review");
  await writeFromMemory(page, "a", "あ");
  await expect(page.getByText("Review 2 of 2")).toBeVisible();
  await page.getByRole("button", { name: "I don't remember" }).click();
  await expect(page.getByRole("heading", { name: "Trace い" })).toBeVisible();

  const days = async () => Object.fromEntries(
    (await prisma.reviewItem.findMany({ where: { userId } })).map((i) => [i.itemId, Math.ceil((i.dueAt.getTime() - Date.now()) / DAY)]));
  await expect.poll(days).toEqual({ hira_a: 14, hira_i: 1 });
});

test("someone who knows some hiragana is asked before being taught", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/start");
  await page.getByText("Some hiragana").click();
  await finishStart(page);
  await expect(page.getByText("Letter 1 of 10")).toBeVisible();
  await draw(page, "あ");
  await expect(page.getByText("You already know this one.")).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "I don't remember" }).click();
  await expect(page.getByRole("heading", { name: "Remember it" })).toBeVisible();
});

test("someone who knows all kana gets words", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/start");
  await page.getByText("All kana, or more").click();
  const choose = page.getByRole("button", { name: "Choose my level" });
  while (!(await choose.isVisible())) await page.getByRole("button", { name: "Next", exact: true }).click();
  await choose.click();
  await expect(page.getByRole("heading", { name: "Which level are you?" })).toBeVisible();
  // Saying so without the test still works: leave the test and open the lesson.
  await page.goto("/lesson");
  // Four words, then a kanji.
  for (let i = 1; i <= 4; i++) {
    await expect(page.getByText(`New word ${i} of 5`)).toBeVisible();
    await page.getByRole("button", { name: "Next", exact: true }).click();
  }
  await expect(page.getByText("New kanji 5 of 5")).toBeVisible();
  await page.getByRole("button", { name: "Trace 一" }).click();
  await page.getByRole("button", { name: "Skip tracing" }).click();
  // The new words are matched, heard and built before they are asked for.
  await passDrills(page);
  await page.getByRole("button", { name: "Show the answer" }).click();
  await expectAccessible(page);
  await picture(page, "word-card");
  // A mis-tapped "Forgot" can be taken back.
  await page.getByRole("button", { name: "Forgot" }).click();
  await page.getByRole("button", { name: "I did know it" }).click();
  await expect(page.getByText("From memory 2 of 5")).toBeVisible();
});

test("answers given offline are kept, then saved", async ({ page, context }) => {
  const userId = await learnerWithDue(page, ["hira_a", "hira_i"]);
  await page.goto("/lesson");
  await expect(page.getByText("Review 1 of 2")).toBeVisible();
  await context.setOffline(true);
  await writeFromMemory(page, "a", "あ");
  await expect(page.getByText("You are offline.")).toBeVisible();
  await expectAccessible(page);
  await picture(page, "offline");
  expect(await prisma.answer.count({ where: { userId } })).toBe(0);
  await context.setOffline(false);
  // Phone emulation sends no "online" event, so this waits for the timed retry.
  await expect(page.getByText("You are offline.")).toHaveCount(0, { timeout: 12_000 });
  await expect.poll(() => prisma.answer.count({ where: { userId } })).toBe(1);
});

test("the word of the day can be forgotten", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/word");
  await expect(page.getByRole("heading", { name: "Remember it" })).toBeVisible();
  await expectAccessible(page);
  await picture(page, "word");
  await page.getByRole("button", { name: "Forgot" }).click();
  await expect(page.getByText("It comes back tomorrow.")).toBeVisible();
  await page.getByRole("link", { name: "Back to Today" }).click();
  await expect(page.getByRole("link", { name: /It comes back tomorrow/ })).toBeVisible();
});

test("a letter that keeps slipping is offered for practice", async ({ page }) => {
  const userId = await learnerWithDue(page, []);
  await prisma.answer.createMany({
    data: [1, 2, 3].map((n) => ({
      userId, kind: "kana", itemId: "hira_nu", mode: "write", correct: n === 1, mistake: n === 1 ? null : "direction",
      clientId: crypto.randomUUID(), createdAt: new Date(Date.now() - n * DAY),
    })),
  });
  await page.reload();
  await expect(page.getByText("Missed in 2 of your last 3 tries.")).toBeVisible();
  await picture(page, "today-slipping");
  await page.getByRole("link", { name: "Practise ぬ" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "nu", exact: true })).toBeVisible();
});

test("a wrong password and a taken email are explained", async ({ page, browser }) => {
  const { email } = await signUp((await browser.newContext()).request);
  await page.goto("/login");
  await expectAccessible(page);
  await picture(page, "login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel(/^Password/).fill("wrong-password");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "does not match" })).toBeVisible();

  await page.goto("/signup");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel(/^Password/).fill("another-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "already an account" })).toBeVisible();
});

test("log in goes only to pages on this site", async ({ page, browser }) => {
  const { email } = await signUp((await browser.newContext()).request);
  await page.goto("/login?next=//example.com/word");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel(/^Password/).fill("correct-horse");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /new letters today/ })).toBeVisible();
  expect(new URL(page.url()).hostname).toBe("localhost");
});

test("the whole letter shows at once for people who turn motion off", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await signUp(page.request);
  await page.goto("/lesson");
  const last = page.getByRole("img", { name: "あ, drawn stroke by stroke" }).locator(".letter-stroke").last();
  await expect(last).toHaveCSS("opacity", "1");
  await expect(last).toHaveCSS("stroke-dashoffset", /^0/);
});

test("the new pages are readable at night", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/signup");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expectAccessible(page);
  await learnerWithDue(page, ["hira_a"]);
  for (const path of ["/", "/lesson", "/word", "/start"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expectAccessible(page);
    await picture(page, `night${path.replace("/", "-")}`);
  }
});

test("a hardcore learner meets hiragana, katakana and a kanji on the first day", async ({ page }) => {
  const { email } = await signUp(page.request);
  await page.goto("/start");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByText("A Japanese exam").click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByText("Hardcore").click();
  await finishStart(page);

  for (const [romaji, character] of [["a", "あ"], ["a", "ア"], ["i", "い"], ["i", "イ"]]) {
    await expect(page.getByRole("heading", { level: 1, name: romaji, exact: true })).toBeVisible();
    await page.getByRole("button", { name: `Trace ${character}` }).click();
    await page.getByRole("button", { name: "Skip tracing" }).click();
  }
  await expect(page.getByText("New kanji 5 of 5")).toBeVisible();
  await expectAccessible(page);
  await picture(page, "kanji-meet");
  await page.getByRole("button", { name: "Trace 一" }).click();
  await draw(page, "一", strokes["一"]);
  await picture(page, "kanji-trace");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await passDrills(page);
  for (let i = 0; i < 4; i++) {
    await page.getByRole("button", { name: "I don't remember" }).click();
    await page.getByRole("button", { name: "Skip tracing" }).click();
  }
  await expect(page.getByText("Write the kanji from memory")).toBeVisible();
  await expectAccessible(page);
  await picture(page, "kanji-write");
  await draw(page, "一", strokes["一"]);
  await expect(page.getByText("Remembered.")).toBeVisible();

  const user = await prisma.user.findUniqueOrThrow({ where: { email } });
  expect(user).toMatchObject({ studyWay: "hardcore", purpose: "exam", dailyVocabGoal: 5 });
  await expect.poll(() => prisma.reviewItem.count({ where: { userId: user.id, kind: "kanji", itemId: "一", learnedAt: { not: null } } })).toBe(1);

  await page.goto("/");
  await expect(page.getByRole("link", { name: "Exam practice" })).toBeVisible();
  await openSettings(page, "Lessons");
  await expect(page.getByRole("button", { name: "Hardcore" })).toHaveAttribute("aria-pressed", "true");
  const saved = page.waitForResponse("**/api/user/settings");
  await page.getByRole("button", { name: "Medium" }).click();
  expect((await saved).ok()).toBe(true);
  expect((await page.request.patch("/api/user/settings", { data: { studyWay: "extreme" } })).status()).toBe(400);
});

test("a backlog is named on Today, and the rest can be reviewed straight after", async ({ page }) => {
  test.setTimeout(150_000);
  const sounds = ["a", "i", "u", "e", "o", "ka", "ki", "ku", "ke", "ko", "sa", "shi", "su", "se", "so", "ta", "chi", "tsu", "te", "to", "na", "ni"];
  await learnerWithDue(page, sounds.map((r) => `hira_${r}`), { stage: 2, daysAgo: 9 });
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "20 letters are due" })).toBeVisible();
  await expect(page.getByText("2 more are waiting after these.")).toBeVisible();
  await expectAccessible(page);

  await page.getByRole("link", { name: "Start today's lesson" }).click();
  const characters = [..."あいうえおかきくけこさしすせそたちつてとなに"];
  for (let i = 1; i <= 20; i++) {
    await expect(page.getByText(`Review ${i} of 20`)).toBeVisible();
    // The order of letters due at the same moment is not fixed.
    const sound = await page.getByRole("heading", { level: 1 }).innerText();
    await writeFromMemory(page, sound, characters[sounds.indexOf(sound)]);
  }
  // A few questions use the letters just reviewed.
  await passDrills(page);
  await expect(page.getByText("2 more items are still due.")).toBeVisible();
  await expectAccessible(page);
  await picture(page, "done-backlog");
  await page.getByRole("button", { name: "Review 2 more" }).click();
  await expect(page.getByText("Review 1 of 2")).toBeVisible();
});
