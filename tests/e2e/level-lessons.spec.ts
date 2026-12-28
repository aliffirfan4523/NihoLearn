import AxeBuilder from "@axe-core/playwright";
import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

const prisma = new PrismaClient({
  datasourceUrl: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho",
});
test.afterAll(() => prisma.$disconnect());

test("a learner past N5 gets N4 words and kanji in the daily lesson", async ({ page }) => {
  const { email } = await signUp(page.request);
  await page.goto("/");
  const user = await prisma.user.update({ where: { email }, data: { knowsKana: true, studyWay: "steady", japaneseLevel: "Passed N5" } });
  const [words, kanji] = await Promise.all([
    prisma.vocabulary.findMany({ where: { level: "N5" }, select: { id: true } }),
    prisma.kanji.findMany({ where: { jlpt: "N5" }, select: { character: true } }),
  ]);
  const later = new Date(Date.now() + 90 * 86_400_000);
  await prisma.reviewItem.createMany({
    data: [...words.map((w) => ["word", w.id]), ...kanji.map((k) => ["kanji", k.character])].map(([kind, itemId]) => ({
      userId: user.id, kind, itemId, stage: 3, dueAt: later, lastReviewedAt: new Date(0), createdAt: new Date(0),
    })),
  });
  await prisma.grammarProgress.create({ data: { userId: user.id, grammarId: "path_24", level: "Path", status: "mastered" } });

  const picture = (name: string) => page.screenshot({ path: `test-results/pictures/level-${name}-${test.info().project.name}.png` });
  const accessible = async () => {
    await page.waitForTimeout(400);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
    expect(await page.evaluate((width) => document.documentElement.scrollWidth - width, page.viewportSize()!.width)).toBeLessThanOrEqual(0);
  };

  await page.goto("/");
  await expect(page.getByText("New today from the N4 list.")).toBeVisible();
  await accessible();
  await picture("today");
  await page.getByRole("link", { name: "Start today's lesson" }).click();
  await page.waitForURL("**/lesson");
  await page.waitForTimeout(500);
  await accessible();
  await picture("first");
});
