import { PrismaClient } from "@prisma/client";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { kanaPaths } from "@/lib/strokes";
import { referenceStrokes } from "@/lib/strokes/judge";
import { kanaToRomaji } from "@/lib/japanese-utils";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { drawWithMouse } from "../support/handwriting";
import { pressMap } from "../support/map";

const prisma = new PrismaClient({
  datasourceUrl: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho",
});
test.afterAll(() => prisma.$disconnect());

const panel = (page: Page) => page.locator("[data-street-game]");
const square = (page: Page) => page.getByRole("img", { name: /^Writing square/ });
const note = (page: Page) => page.locator("[data-note]");
const button = (page: Page, name: string | RegExp) => panel(page).getByRole("button", { name }).first();

/** A new learner who can write these letters already, standing at the boat. */
async function atTheBoat(page: Page, knows: string[] = []) {
  const { email } = await signUp(page.request);
  await page.addInitScript(() => localStorage.setItem("niholearn-street-tutorial", "done"));
  if (knows.length) {
    await page.goto("/");
    const user = await prisma.user.findUniqueOrThrow({ where: { email } });
    const last = new Date(Date.now() - 3 * 86_400_000);
    await prisma.reviewItem.createMany({
      data: knows.map((itemId) => ({ userId: user.id, kind: "kana", itemId: `hira_${kanaToRomaji(itemId)}`, stage: 0, createdAt: last, lastReviewedAt: last, learnedAt: last, dueAt: last })),
    });
  }
  await page.goto("/street?at=seaside");
}
async function goFishing(page: Page) {
  await expect(note(page)).toBeInViewport();
  await pressMap(page, 610);
  await expect(note(page)).toContainText("Fish from it", { timeout: 20_000 });
  await note(page).getByRole("button", { name: "Go fishing" }).click();
}
/** Which fish is right is only said by the sound, so the hint is read. */
async function asked(page: Page) {
  await button(page, "Hint").click();
  return (await panel(page).getByText("It sounds like").locator("b").textContent())!;
}
async function fishFor(page: Page, romaji: string): Promise<Locator> {
  for (const fish of await panel(page).locator("[data-fish]").all()) {
    if (kanaToRomaji((await fish.getAttribute("data-fish"))!) === romaji) return fish;
  }
  throw new Error(`No fish says ${romaji}`);
}
async function allInView(page: Page) {
  for (const control of await panel(page).getByRole("button").all()) await expect(control).toBeInViewport({ ratio: 1 });
}

test("hearing a word and catching its fish pays, and one that is missed gets away", async ({ page }) => {
  await atTheBoat(page);
  await goFishing(page);
  await expect(panel(page)).toContainText("Hear and catch");
  expect(await axeFailures(page)).toEqual([]);
  await button(page, /^Hear and catch/).click();
  for (let turn = 1; turn <= 5; turn++) {
    await expect(panel(page)).toContainText(`${turn} of 5`);
    const right = await fishFor(page, await asked(page));
    await allInView(page);
    if (turn === 5) {
      // The last one is missed on purpose.
      const rightWord = (await right.getAttribute("data-fish"))!;
      await panel(page).locator(`[data-fish]:not([data-fish="${rightWord}"])`).first().click();
      await expect(panel(page).getByRole("status")).toContainText("It got away.");
    } else {
      await right.click();
      await expect(panel(page).getByRole("status")).toContainText("Caught it!");
    }
    await allInView(page);
    if (turn === 2) expect(await axeFailures(page)).toEqual([]);
    await button(page, turn === 5 ? "Finish" : "Next").click();
  }
  await expect(panel(page)).toContainText("4 of 5 right");
  await expect(panel(page)).toContainText("+80 yen");
  await expect(panel(page).getByRole("list", { name: "Your bucket" }).getByRole("listitem")).toHaveCount(4);
  await allInView(page);
  await button(page, "Done").click();
  await expect(panel(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Your bag/ })).toContainText("380 yen");
});

test("writing the letter a fish wants catches it", async ({ page }) => {
  await atTheBoat(page);
  await goFishing(page);
  await button(page, /^Write and catch/).click();
  for (let turn = 1; turn <= 3; turn++) {
    await expect(panel(page)).toContainText(`${turn} of 3`);
    // A beginner is shown the shape to trace, and its name says which letter it is.
    const name = (await square(page).getAttribute("aria-label"))!;
    const character = name.replace("Writing square for ", "")[0];
    expect(Object.keys(kanaPaths)).toContain(character);
    await expect(square(page)).toBeInViewport({ ratio: 1 });
    await expect(button(page, "Show me")).toBeVisible();
    await expect(button(page, "Start again")).toBeVisible();
    await allInView(page);
    for (const stroke of referenceStrokes(character)) await drawWithMouse(page, square(page), stroke);
    await expect(panel(page)).toContainText("Caught it!");
    await allInView(page);
    await button(page, turn === 3 ? "Finish" : "Next fish").click();
  }
  await expect(panel(page)).toContainText("3 of 3 right");
  await expect(panel(page)).toContainText("+60 yen");
});

test("someone who knows the first rows writes whole words from memory", async ({ page }) => {
  await atTheBoat(page, [..."あいうえおかきくけこ"]);
  await goFishing(page);
  await button(page, /^Write and catch/).click();
  await expect(panel(page).getByTestId("written")).toContainText("＿");
  await expect(panel(page).getByRole("heading")).toContainText("Write");
  await expect(square(page)).toHaveAttribute("aria-label", /^Writing square for [a-z]+$/);
  await allInView(page);
});

for (const [way, width, height] of [["upright", 360, 640], ["sideways", 780, 340]] as const) {
  test(`everything to press is on a small phone held ${way}`, async ({ browser, baseURL }, info) => {
    test.skip(info.project.name !== "phone", "phones only");
    const context = await browser.newContext({ baseURL, viewport: { width, height }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    await signUp(page.request);
    await page.addInitScript(() => localStorage.setItem("niholearn-street-tutorial", "done"));
    await page.goto("/street?at=seaside");
    await expect(note(page)).toBeInViewport();
    await pressMap(page, 610);
    // Held sideways the button is beside the joystick, not on the note.
    await page.getByRole("button", { name: "Go fishing" }).click({ timeout: 20_000 });
    await allInView(page);
    await button(page, /^Hear and catch/).click();
    await allInView(page);
    await panel(page).locator("[data-fish]").first().click();
    await allInView(page);
    await button(page, "Close").click();
    await page.getByRole("button", { name: "Go fishing" }).click();
    await button(page, /^Write and catch/).click();
    await expect(square(page)).toBeInViewport({ ratio: 1 });
    await expect(button(page, "Start again")).toBeInViewport({ ratio: 1 });
    await allInView(page);
    await context.close();
  });
}
