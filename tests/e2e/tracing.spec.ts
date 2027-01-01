import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { referenceStrokes } from "@/lib/strokes/judge";
import { drawWithFinger, drawWithMouse } from "../support/handwriting";

const い = referenceStrokes("い");
const square = (page: Page) => page.getByRole("img", { name: /^Writing square/ });
const status = (page: Page) => page.getByRole("status");

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Write い" }).click();
});

test("a visitor traces a letter without an account, then writes it from memory", async ({ page }) => {
  await expect(status(page)).toContainText("Stroke 1 of 2");
  for (const stroke of い) await drawWithMouse(page, square(page), stroke);
  await expect(status(page)).toContainText("You wrote い (i). Every stroke in order.");

  await page.getByRole("button", { name: "Now write it from memory" }).click();
  await expect(status(page)).toContainText("from memory");
  await expect(page.getByTestId("guide")).toHaveCount(0);
  for (const stroke of い) await drawWithMouse(page, square(page), stroke);
  await expect(status(page)).toContainText("You wrote い (i). Every stroke in order.");
});

test("each kind of mistake is explained, and you can carry on", async ({ page }) => {
  await drawWithMouse(page, square(page), い[1]);
  await expect(status(page)).toContainText("Not that stroke yet");
  await drawWithMouse(page, square(page), [...い[0]].reverse());
  await expect(status(page)).toContainText("Right line, wrong way");
  await drawWithMouse(page, square(page), い[0].slice(0, 7));
  await expect(status(page)).toContainText("Too short");
  await drawWithMouse(page, square(page), い[0]);
  await expect(status(page)).toContainText("stroke 2 of 2");
});

test("Start again clears the square", async ({ page }) => {
  await drawWithMouse(page, square(page), い[0]);
  await page.getByRole("button", { name: "Start again" }).click();
  await expect(status(page)).toContainText("Stroke 1 of 2");
  await expect(page.getByTestId("ink")).toHaveCount(0);
});

test("from memory, Show me reveals only the current stroke", async ({ page }) => {
  for (const stroke of い) await drawWithMouse(page, square(page), stroke);
  await page.getByRole("button", { name: "Now write it from memory" }).click();
  await page.getByRole("button", { name: "Show me" }).click();
  await expect(page.getByTestId("guide")).toHaveCount(1);
  await drawWithMouse(page, square(page), い[0]);
  await expect(page.getByTestId("guide")).toHaveCount(0);
});

test("the next step comes into view by itself", async ({ page }) => {
  for (const stroke of い) await drawWithMouse(page, square(page), stroke);
  const next = page.getByRole("button", { name: "Now write it from memory" });
  await expect(next).toBeInViewport({ ratio: 1 });
  await next.click();
  await expect(square(page)).toBeInViewport({ ratio: 1 });
});

test("a finger draws instead of scrolling the page", async ({ page, isMobile }) => {
  test.skip(!isMobile, "touch screens only");
  await square(page).scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  await drawWithFinger(page, square(page), い[0]);
  await expect(status(page)).toContainText("stroke 2 of 2");
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  await drawWithFinger(page, square(page), い[1]);
  await expect(status(page)).toContainText("You wrote い");
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`the home page has no accessibility failures, ${colorScheme}`, async ({ page }) => {
    await page.evaluate((dark) => document.documentElement.classList.toggle("dark", dark), colorScheme === "dark");
    await drawWithMouse(page, square(page), [...い[0]].reverse());
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
  });
}

test("nothing spills sideways", async ({ page }) => {
  const spill = await page.evaluate((width) => document.documentElement.scrollWidth - width, page.viewportSize()!.width);
  expect(spill).toBeLessThanOrEqual(0);
});
