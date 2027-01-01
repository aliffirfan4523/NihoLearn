import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

const prisma = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho" });
test.afterAll(() => prisma.$disconnect());

test("a word search points to the other levels that have the word", async ({ page }) => {
  await signUp(page.request);
  const found = await prisma.vocabulary.groupBy({ by: ["level"], where: { meaning: { contains: "water", mode: "insensitive" } }, _count: { _all: true } });
  const other = found.find((f) => f.level !== "N5");
  test.skip(!other, "This copy of the word list has no such word past N5");
  await page.goto("/n5/vocabulary?q=water");
  await page.getByRole("link", { name: `${other!.level} (${other!._count._all})`, exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: `${other!.level} words` })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "for “water”" })).toContainText(String(other!._count._all));
});
