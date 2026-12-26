import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

const prisma = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho" });
test.afterAll(() => prisma.$disconnect());

test("the words in my reviews can be taken to Anki", async ({ page }) => {
  const { email } = await signUp(page.request);
  const user = await prisma.user.findUniqueOrThrow({ where: { email } }).catch(async () => {
    await page.goto("/");
    return prisma.user.findUniqueOrThrow({ where: { email } });
  });
  const word = await prisma.vocabulary.findFirstOrThrow({ where: { level: "N5" }, orderBy: { id: "asc" } });
  const now = new Date();
  await prisma.reviewItem.createMany({
    data: [
      { userId: user.id, kind: "word", itemId: word.id, stage: 0, createdAt: now, lastReviewedAt: now, learnedAt: now, dueAt: now },
      { userId: user.id, kind: "kana", itemId: "hira_a", stage: 0, createdAt: now, lastReviewedAt: now, learnedAt: now, dueAt: now },
    ],
  });
  await page.goto("/settings/data");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Download my words" }).click()]);
  expect(download.suggestedFilename()).toBe("niholearn-words.txt");
  const lines = (await (await page.request.get("/api/user/words")).text()).trimEnd().split("\n");
  expect(lines).toHaveLength(4);
  expect(lines[3].split("\t")[0]).toBe(word.word.split(/;\s*/)[0]);
});
