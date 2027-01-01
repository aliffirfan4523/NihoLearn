import AxeBuilder from "@axe-core/playwright";
import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { referenceStrokes } from "@/lib/strokes/judge";
import { signUp } from "../support/account";
import { drawWithFinger, drawWithMouse } from "../support/handwriting";
import { openSettings } from "../support/settings";

const prisma = new PrismaClient({
  datasourceUrl: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho",
});
test.afterAll(() => prisma.$disconnect());

async function expectAccessible(page: Page) {
  await page.waitForTimeout(400);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
  expect(await page.evaluate((width) => document.documentElement.scrollWidth - width, page.viewportSize()!.width)).toBeLessThanOrEqual(0);
}

const picture = (page: Page, name: string) =>
  page.screenshot({ path: `test-results/pictures/${name}-${test.info().project.name}.png` });

/**
 * Answers every question, using the database to know the right answer. The first
 * `wrong` kana reading questions are answered wrongly.
 */
async function takeKanaTest(page: Page, wrong: number) {
  const kana = await prisma.kana.findMany();
  let missed = 0;
  for (let n = 1; n <= 11; n++) {
    await expect(page.getByRole("progressbar", { name: "Question" })).toHaveAttribute("aria-valuenow", String(n));
    const heading = page.getByRole("heading", { level: 2 });
    await expect(heading).toBeVisible();
    const title = (await heading.innerText()).trim();
    const write = title.match(/^Write (\w+)(?:, the one made from (.))?, in (\w+)/);
    if (write) {
      // じ and ぢ are both "ji": the question says which letter it is made from.
      const alike = kana.filter((k) => k.romaji === write[1] && k.type === write[3]);
      const letter = alike.find((k) => k.character.normalize("NFD")[0] === write[2]) ?? alike[0];
      const square = page.getByRole("img", { name: /^Writing square/ });
      const draw = test.info().project.name === "phone" ? drawWithFinger : drawWithMouse;
      for (const stroke of referenceStrokes(letter.character)) await draw(page, square, stroke);
    } else {
      const character = (await page.locator("p[lang=ja]").first().innerText()).trim();
      const right = kana.find((k) => k.character === character)!.romaji;
      const options = page.locator("section button:not([aria-label])").filter({ hasText: /^[a-z]+$/ });
      if (missed < wrong) {
        missed++;
        await options.filter({ hasNotText: new RegExp(`^${right}$`) }).first().click();
      } else await options.filter({ hasText: new RegExp(`^${right}$`) }).click();
      if (n === 1) await picture(page, "level-question");
    }
    await page.getByRole("button", { name: n === 11 ? "See how it went" : "Next", exact: true }).click();
  }
}

test("passing the kana test skips the kana and opens their houses, and a miss goes to reviews", async ({ page }) => {
  test.setTimeout(120_000);
  const { email } = await signUp(page.request);
  await page.goto("/level");
  await expect(page.getByRole("heading", { name: "Which level are you?" })).toBeVisible();
  await expectAccessible(page);
  await picture(page, "level-choice");
  await page.getByRole("button", { name: "Start the test" }).click();
  await expect(page.getByRole("heading", { name: "Skip test: kana" })).toBeVisible();
  await takeKanaTest(page, 1);

  await expect(page.getByRole("heading", { name: "You passed kana" })).toBeVisible();
  await expect(page.getByText("The one you missed is now in your reviews.")).toBeVisible();
  await expectAccessible(page);
  await picture(page, "level-result");
  const user = await prisma.user.findUniqueOrThrow({ where: { email } });
  expect(user).toMatchObject({ japaneseLevel: "Passed kana", knowsKana: true, studyWay: "steady" });
  // Only the miss is written down: nothing says the others were handwritten.
  const items = await prisma.reviewItem.findMany({ where: { userId: user.id } });
  expect(items).toHaveLength(1);
  expect(items[0]).toMatchObject({ kind: "kana", learnedAt: null });
  expect(await prisma.kanaWriting.count({ where: { userId: user.id } })).toBe(0);

  await page.getByRole("link", { name: "Go to my lesson" }).click();
  // The miss is asked, and the new items are words.
  await expect(page.getByText("Review 1 of 1")).toBeVisible();
  await page.goto("/street");
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeAttached();
  await picture(page, "level-street");
  // Skipped letters open houses but pay no money for writing.
  await expect(page.getByText(/for writing \d+ new/)).toHaveCount(0);
});

test("failing changes nothing", async ({ page }) => {
  test.setTimeout(120_000);
  const { email } = await signUp(page.request);
  await page.goto("/level?test=kana");
  await takeKanaTest(page, 8);
  await expect(page.getByRole("heading", { name: "Not yet, and that is fine" })).toBeVisible();
  const user = await prisma.user.findUniqueOrThrow({ where: { email } });
  expect(user).toMatchObject({ japaneseLevel: "Complete Beginner", knowsKana: false });
  expect(await prisma.reviewItem.count({ where: { userId: user.id } })).toBe(0);
});

test("a passed level can be given up in Settings", async ({ page }) => {
  const { email } = await signUp(page.request);
  await page.goto("/");
  await prisma.user.update({ where: { email }, data: { japaneseLevel: "Passed N4", knowsKana: true } });
  await openSettings(page, "Lessons");
  await expect(page.getByText("Passed N4.")).toBeVisible();
  await page.getByRole("link", { name: "Change" }).click();
  await page.getByText("Beginner", { exact: true }).click();
  await page.getByRole("button", { name: "Start from the beginning" }).click();
  await expect.poll(async () => (await prisma.user.findUniqueOrThrow({ where: { email } })).japaneseLevel).toBe("Complete Beginner");
});

test("an N4 test asks words and kanji too", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/level?test=N4");
  await expect(page.getByRole("heading", { name: "Skip test: N4" })).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Question" })).toHaveAttribute("aria-valuemax", "25");
  await expectAccessible(page);
});
