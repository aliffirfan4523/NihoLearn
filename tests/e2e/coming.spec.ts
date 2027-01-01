import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";
const prisma = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho" });
test.afterAll(() => prisma.$disconnect());
test("the progress page shows the reviews of the week ahead", async ({ page }) => {
  const { email } = await signUp(page.request);
  await page.goto("/progress");
  await expect(page.getByText("None in the next 7 days.")).toBeVisible();
  const user = await prisma.user.findUniqueOrThrow({ where: { email } });
  const at = (d: number) => new Date(Date.now() + d * 86_400_000);
  await prisma.reviewItem.createMany({ data: [-2, 0, 1, 1, 1, 3, 3, 6, 9].map((d, i) => ({ userId: user.id, kind: "kana", itemId: `x${i}`, stage: 0, createdAt: at(-3), lastReviewedAt: at(-3), learnedAt: at(-3), dueAt: at(d) })) });
  await page.reload();
  const list = page.getByRole("region", { name: "Reviews coming up" });
  await expect(list.getByRole("listitem")).toHaveText(["Today2", "Tomorrow3", /0$/, /2$/, /0$/, /0$/, /1$/]);
  await expect(list.getByRole("link", { name: "Do today's reviews" })).toHaveAttribute("href", "/lesson");
});
