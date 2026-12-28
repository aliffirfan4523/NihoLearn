import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

const prisma = new PrismaClient({
  datasourceUrl: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho",
});
test.afterAll(() => prisma.$disconnect());

test("the calendar goes back as far as the first month studied", async ({ page }) => {
  const { email } = await signUp(page.request);
  await page.goto("/progress");
  const months = page.getByRole("navigation", { name: "Months" });
  await expect(months.getByRole("link")).toHaveCount(0);

  const user = await prisma.user.findUniqueOrThrow({ where: { email } });
  const date = new Date();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() - 2);
  date.setUTCDate(15);
  await prisma.studySession.create({ data: { userId: user.id, date, durationMinutes: 1, level: "kana", activities: "[]" } });
  await page.reload();

  // Two steps back, through the empty month between, and no further.
  for (let step = 0; step < 2; step++) {
    const from = page.url();
    await months.getByRole("link", { name: "Earlier" }).click();
    await expect(page).not.toHaveURL(from);
  }
  await expect(page.getByText("1 day studied.")).toBeVisible();
  await expect(months.getByRole("link", { name: "Earlier" })).toHaveCount(0);
});
