import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { everydayPoints } from "@/lib/everyday/points";
import { PARTS } from "@/lib/path/stages";

const prisma = new PrismaClient({
  datasourceUrl: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho",
});
test.afterAll(() => prisma.$disconnect());

async function learner(page: Page, marks: { grammarId: string; level: string }[]) {
  const { email } = await signUp(page.request);
  await page.goto("/");
  const user = await prisma.user.findUniqueOrThrow({ where: { email } });
  await prisma.grammarProgress.createMany({ data: marks.map((mark) => ({ ...mark, userId: user.id, status: "mastered" })) });
}

for (const passed of [8, 11, 19]) {
  test(`after ${passed} finished stages, Continue is on the first screen`, async ({ page }, { project }) => {
    if (project.name === "phone") await page.setViewportSize({ width: 360, height: 640 });
    await learner(page, [{ grammarId: `path_${passed}`, level: "Path" }]);
    await page.goto("/path");
    const go = page.getByRole("link", { name: "Continue" });
    await expect(go).toBeInViewport({ ratio: 1 });
    // Not under the menu at the bottom of a phone either.
    await go.click({ trial: true });
    expect(await page.evaluate(() => scrollY)).toBe(0);
    // The part being studied is on the page; the parts after it are shut.
    const inPart = PARTS.find((part) => passed < part.to)!.to - passed;
    await expect(page.getByRole("heading", { level: 3 })).toHaveCount(inPart);
    expect(await axeFailures(page)).toEqual([]);

    for (const part of await page.locator("main details summary").all()) await part.click();
    await expect(page.getByRole("heading", { level: 3 })).toHaveCount(32 - passed);
    expect(await axeFailures(page)).toEqual([]);

    await page.getByRole("link", { name: "Show finished stages" }).click();
    await expect(page.getByRole("heading", { level: 3 })).toHaveCount(32);
    expect(await axeFailures(page)).toEqual([]);
    await page.getByRole("link", { name: "Hide finished stages" }).click();
    await expect(page.getByRole("link", { name: "Show finished stages" })).toBeVisible();
  });
}

test("with every stage finished, the whole road shows", async ({ page }) => {
  await learner(page, [{ grammarId: "path_32", level: "Path" }]);
  await page.goto("/path");
  await expect(page.getByRole("heading", { level: 3 })).toHaveCount(32);
});

test("Everyday opens at the next point, and goes on from there", async ({ page }) => {
  const soft = everydayPoints.findIndex((point) => point.group === "soft");
  const next = everydayPoints[soft + 1];
  await learner(page, everydayPoints.slice(0, soft + 1).map((point) => ({ grammarId: point.id, level: "Everyday" })));
  await page.goto("/everyday");
  await expect(page.locator("article")).toHaveCount(everydayPoints.filter((point) => point.group === "soft").length);

  await expect(page.getByRole("button", { name: /^Carry on/ })).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: `Carry on: ${next.title}` }).click();
  const point = page.locator(`#${next.id}`);
  await expect(point.getByRole("heading")).toBeInViewport({ ratio: 1 });
  await point.getByRole("button", { name: "Known", exact: true }).click();
  await point.getByRole("button", { name: `Next: ${everydayPoints[soft + 2].title}` }).click();
  const following = page.locator(`#${everydayPoints[soft + 2].id}`);
  await expect(following.getByRole("heading")).toBeInViewport({ ratio: 1 });
  await expect(following.getByRole("group")).toBeVisible();
  await expect(point.getByRole("group")).toBeHidden();
  await expect(point.getByRole("img", { name: "Known" })).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);
});

test("the test levels show once JLPT is chosen", async ({ page }) => {
  await learner(page, []);
  await page.goto("/path");
  const menu = page.getByRole("navigation", { name: "Ways to learn" });
  await expect(menu.getByRole("link")).toHaveCount(5);
  await menu.getByRole("link", { name: "JLPT" }).click();
  await expect(page).toHaveURL(/\/n5$/);
  await menu.getByRole("link", { name: "N3" }).click();
  await expect(page).toHaveURL(/\/n3$/);
  await expect(menu.getByRole("link", { name: "N3" })).toHaveAttribute("aria-current", "page");
});
