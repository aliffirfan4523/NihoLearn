import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { signUp } from "../support/account";

const prisma = new PrismaClient({
  datasourceUrl: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho",
});
test.afterAll(() => prisma.$disconnect());

/** Opens the path after `passed` stages, and waits until the pages it links to are loaded. */
async function openPath(page: Page, passed: number) {
  const { email } = await signUp(page.request);
  await page.goto("/");
  const user = await prisma.user.findUniqueOrThrow({ where: { email } });
  await pass(user.id, passed);
  await page.goto("/path");
  await loadedAhead(page);
  return user.id;
}

const pass = (userId: string, stage: number) =>
  prisma.grammarProgress.create({ data: { userId, grammarId: `path_${stage}`, level: "Path", status: "mastered" } });

async function loadedAhead(page: Page) {
  // Loading ahead starts once the page is quiet.
  await page.waitForTimeout(1500);
  await page.waitForLoadState("networkidle");
}

const mainMenu = (page: Page) => page.getByRole("navigation", { name: "Main", exact: true }).filter({ visible: true });
const waysToLearn = (page: Page) => page.getByRole("navigation", { name: "Ways to learn" });

for (const [name, menu, heading] of [
  ["Kana", waysToLearn, "Kana"],
  ["Everyday", waysToLearn, "Everyday Japanese"],
  ["JLPT", waysToLearn, "N5, the first JLPT level"],
  ["Stories", mainMenu, "Stories"],
  ["Practice", mainMenu, "Practice"],
] as const) {
  test(`${name} is loaded before it is tapped`, async ({ page, context }) => {
    await openPath(page, 1);
    // With no connection, only a page that is already here can open.
    await context.setOffline(true);
    await menu(page).getByRole("link", { name }).click();
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  });
}

test("a page loaded ahead is loaded again once something is saved", async ({ page }) => {
  const userId = await openPath(page, 1);
  await mainMenu(page).getByRole("link", { name: "Practice" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Practice" })).toBeVisible();
  await loadedAhead(page);

  await pass(userId, 2);
  const saved = await page.evaluate(async () => (await fetch("/api/user/settings", {
    method: "PATCH", headers: { "Content-Type": "application/json" }, body: "{}",
  })).status);
  expect(saved).toBeLessThan(500);
  await mainMenu(page).getByRole("link", { name: "Learn", exact: true }).click();
  await expect(page.getByText("Stage 3 of 24")).toBeVisible();
  await expect(page).toHaveURL(/\/path$/);
});

test("nothing is loaded ahead for people saving data", async ({ page, context }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true } }));
  await openPath(page, 1);
  await context.setOffline(true);
  await waysToLearn(page).getByRole("link", { name: "Everyday" }).click();
  await page.waitForTimeout(1000);
  await expect(page.getByRole("heading", { level: 1, name: "Everyday Japanese" })).toBeHidden();
});
