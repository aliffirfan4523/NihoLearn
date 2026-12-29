import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { START, type TownSave } from "@/lib/street/save";
import { STREET, TAMA_X } from "@/lib/street/street-map";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { standingIn } from "../support/street";

const prisma = new PrismaClient({
  datasources: { db: { url: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho" } },
});
test.afterAll(() => prisma.$disconnect());

const note = (page: Page) => page.locator("[data-note]");
const purse = (page: Page) => page.getByRole("button", { name: /^Your bag/ });
const panel = (page: Page) => page.locator("[data-street-game]");
const inRoom = (page: Page, id: string) => page.locator(`[data-furniture="${id}"]`);

/** Watched at every frame, so that Tama stops as soon as she is there. */
async function hold(page: Page, key: "ArrowLeft" | "ArrowRight", text: string) {
  await expect(note(page)).toBeInViewport();
  await page.keyboard.down(key);
  await page.waitForFunction((wanted) => document.querySelector("[data-note]")?.textContent?.includes(wanted), text, { timeout: 15_000 });
  await page.keyboard.up(key);
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand");
}
async function allInView(page: Page) {
  for (const button of await panel(page).getByRole("button").all()) await expect(button).toBeInViewport({ ratio: 1 });
}
async function spell(page: Page, letters: string) {
  for (const letter of letters) await panel(page).getByRole("list", { name: "Letters" }).getByRole("button", { name: letter, exact: true, disabled: false }).first().click();
}

/** A learner who writes the first three rows from memory. */
async function learner(page: Page, save: Partial<TownSave>) {
  const { email } = await signUp(page.request);
  // The account gets its row with the first request that needs it.
  expect((await page.request.put("/api/town", { data: { ...START, rev: 10, letters: 15, ...save } })).ok()).toBe(true);
  const user = await prisma.user.findUniqueOrThrow({ where: { email } });
  const kana = await prisma.kana.findMany({ where: { character: { in: [..."あいうえおかきくけこさしすせそ"] } } });
  const last = new Date();
  await prisma.reviewItem.createMany({ data: kana.map(({ id }) => ({ userId: user.id, kind: "kana", itemId: id, stage: 3, lastReviewedAt: last, learnedAt: last, dueAt: new Date(last.getTime() + 9e8) })) });
  await page.addInitScript(() => localStorage.setItem("niholearn-street-tutorial", "done"));
}

const SIZES = {
  "as usual": null,
  "on a small phone": { width: 360, height: 640 },
  "sideways under the browser's bars": { width: 793, height: 226 },
};
for (const [how, size] of Object.entries(SIZES)) {
  test(`spelling a word, placing it and moving it, ${how}`, async ({ page, isMobile }) => {
    test.skip(!isMobile && size !== null, "Phones only");
    test.slow();
    if (size) await page.setViewportSize(size);
    await learner(page, { money: 700 });
    await page.goto("/street?home=tama");
    await expect(note(page)).toBeInViewport();
    await hold(page, "ArrowRight", "Spell a word and it is yours.");
    expect(await axeFailures(page)).toEqual([]);
    await page.keyboard.press("Enter");
    await allInView(page);
    expect(await axeFailures(page)).toEqual([]);
    await panel(page).getByRole("button", { name: "Next page" }).click();
    await allInView(page);
    await panel(page).getByRole("button", { name: "Page before" }).click();
    await panel(page).getByRole("button", { name: /Chair/i }).click();

    // Wrong twice: then the word is shown.
    await allInView(page);
    await spell(page, "すい");
    await expect(panel(page)).toContainText("Not quite. Try another order.");
    await allInView(page);
    await spell(page, "すい");
    await expect(panel(page)).toContainText("It is いす, isu.");
    await spell(page, "いす");
    await expect(panel(page)).toContainText("You paid 300 yen.");
    await allInView(page);
    expect(await axeFailures(page)).toEqual([]);
    await panel(page).getByRole("button", { name: "Find a place for it" }).click();
    await expect(purse(page)).toContainText("400 yen");

    await expect(page.getByTestId("carried")).toBeVisible();
    await page.keyboard.down("ArrowRight");
    await expect(note(page)).toContainText("Tama has the chair");
    await page.waitForTimeout(900);
    await page.keyboard.up("ArrowRight");
    await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand");
    await expect(note(page)).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("Enter");
    await expect(inRoom(page, "chair")).toHaveCount(1);
    await expect(page.getByTestId("carried")).toHaveCount(0);
    await expect(note(page)).toContainText("isu, chair");
    // Tama did not jump back to the door, and the chair stands where she is.
    const [cat, chair] = [(await page.getByTestId("tama").boundingBox())!, (await inRoom(page, "chair").boundingBox())!];
    expect(Math.abs(cat.x + cat.width / 2 - chair.x - chair.width / 2)).toBeLessThan(cat.width / 2);

    // Saved, and still there after a reload.
    await expect.poll(async () => typeof ((await (await page.request.get("/api/user/data")).json()) as { town: TownSave }).town.home.chair).toBe("number");
    await page.reload();
    await expect(inRoom(page, "chair")).toHaveCount(1);
    await hold(page, "ArrowRight", "isu, chair");
    await page.keyboard.press("KeyG");
    await expect(inRoom(page, "chair")).toHaveCount(0);
    await hold(page, "ArrowLeft", "Keep the chair for later.");
    await page.keyboard.press("Enter");
    await expect(note(page)).toContainText("1 in the box, ready to use.");
    await page.keyboard.press("Enter");
    await expect(panel(page).getByRole("button", { name: /chair, yours/ })).toBeVisible();
  });
}

test("Tama jumps onto a table and falls when it is taken away", async ({ page }) => {
  await learner(page, { home: { kotatsu: 90 } });
  await page.goto("/street?home=tama");
  await hold(page, "ArrowRight", "heated table");
  const tama = page.getByTestId("tama");
  const floor = (await tama.boundingBox())!.y;
  await page.keyboard.press("ArrowUp");
  await expect(tama).toHaveAttribute("data-now", "jump");
  await expect(tama).toHaveAttribute("data-now", "stand");
  expect((await tama.boundingBox())!.y).toBeLessThan(floor - 10);
  await page.keyboard.press("KeyG");
  await expect.poll(async () => Math.round((await tama.boundingBox())!.y)).toBe(Math.round(floor));
});

test("the door is at the start of the street, clear of the stick on a phone", async ({ page, isMobile }) => {
  await learner(page, {});
  if (isMobile) await page.setViewportSize({ width: 793, height: 226 });
  await page.goto("/street");
  await expect(note(page)).toBeInViewport();
  const map = page.locator("[data-map]");
  const box = (await map.boundingBox())!;
  await map.click({ position: { x: (box.width * TAMA_X) / STREET.width, y: box.height / 2 } });
  await expect(note(page)).toContainText("tama no ie", { timeout: 15_000 });
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand", { timeout: 15_000 });
  if (isMobile) {
    const stick = (await page.getByRole("img", { name: /^Joystick/ }).boundingBox())!;
    await expect.poll(async () => (await page.getByTestId("tama").boundingBox())!.x).toBeGreaterThan(stick.x + stick.width);
  }
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/home=tama/);
  await expect(note(page)).toContainText("The door");
  await standingIn(page, "Inside Tama's house");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/street$/);
  await expect(note(page)).toContainText("tama no ie");
});

test("a word still to learn leads to its lesson", async ({ page }) => {
  await learner(page, {});
  await page.goto("/street?home=tama");
  await hold(page, "ArrowRight", "Furniture");
  await page.keyboard.press("Enter");
  await panel(page).getByRole("button", { name: "Next page" }).click();
  await panel(page).getByRole("button", { name: /Desk/i }).click();
  await expect(page).toHaveURL(/\/lesson\?row=ta/);
});
