import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { HIDING_PLACES } from "@/lib/street/hidden";
import type { TownSave } from "@/lib/street/save";
import { STREET } from "@/lib/street/street-map";
import { TOWN } from "@/lib/street/town";
import { referenceStrokes } from "@/lib/strokes/judge";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { drawWithFinger, drawWithMouse } from "../support/handwriting";

const prisma = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho" });
test.afterAll(() => prisma.$disconnect());

const note = (page: Page) => page.locator("[data-note]");
const panel = (page: Page) => page.locator("[data-street-game]");
const square = (page: Page) => page.getByRole("img", { name: /^Writing square/ });
const spot = (id: string, turn: number) => HIDING_PLACES.find((place) => place.id === id)!.spots[turn];

async function walkTo(page: Page, x: number, width = STREET.width) {
  await expect(note(page)).toBeInViewport();
  const map = page.locator("[data-map]");
  const box = (await map.boundingBox())!;
  await map.click({ position: { x: (box.width * x) / width, y: box.height / 2 } });
  await expect(page.getByTestId("tama")).not.toHaveAttribute("data-now", "stand");
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand", { timeout: 15_000 });
}
async function write(page: Page, character: string, isMobile: boolean) {
  for (const stroke of referenceStrokes(character)) await (isMobile ? drawWithFinger : drawWithMouse)(page, square(page), stroke);
}
async function allInView(page: Page) {
  for (const button of await panel(page).getByRole("button").all()) await expect(button).toBeInViewport({ ratio: 1 });
  await expect(square(page)).toBeInViewport({ ratio: 1 });
}
const savedTown = async (page: Page) => ((await (await page.request.get("/api/user/data")).json()) as { town: TownSave }).town;

let email = "";
test.beforeEach(async ({ page }) => {
  ({ email } = await signUp(page.request));
  await page.addInitScript(() => localStorage.setItem("niholearn-street-tutorial", "done"));
});

test("a letter behind a tree is traced, kept and paid for, and the next one comes tomorrow", async ({ page, isMobile }) => {
  await page.goto("/street");
  await walkTo(page, spot("persimmon", 0).x);
  await expect(note(page)).toContainText("か");
  await expect(note(page)).toContainText("0 of 142 found so far.");
  await note(page).getByRole("button", { name: "Write it" }).click();
  await expect(square(page)).toBeVisible();
  await allInView(page);
  expect(await axeFailures(page)).toEqual([]);
  await write(page, "か", isMobile);
  await expect(panel(page)).toContainText("You found it!");
  await expect(panel(page)).toContainText("+20 yen. 1 of 142 found.");
  await allInView(page);
  expect(await axeFailures(page)).toEqual([]);
  await panel(page).getByRole("button", { name: "Done" }).click();
  await expect(page.locator("[data-hidden=persimmon]")).toHaveCount(0);
  await expect(note(page).filter({ hasText: "か" })).toHaveCount(0);
  await expect.poll(async () => (await savedTown(page)).found).toEqual(["か"]);

  await page.getByRole("button", { name: /^Your bag/ }).click();
  await expect(panel(page)).toContainText("Hidden letters: 1 of 142");
  expect(await axeFailures(page)).toEqual([]);

  await page.clock.setFixedTime(new Date(Date.now() + 86_400_000));
  await page.reload();
  await expect(page.locator("[data-hidden=persimmon]")).toHaveText("き");
});

test("a letter the learner knows hides its shape and is written from memory", async ({ page, isMobile }) => {
  await page.goto("/street");
  const user = await prisma.user.findUniqueOrThrow({ where: { email } });
  const last = new Date(Date.now() - 3 * 86_400_000);
  await prisma.reviewItem.create({ data: { userId: user.id, kind: "kana", itemId: "hira_ka", stage: 0, createdAt: last, lastReviewedAt: last, learnedAt: last, dueAt: last } });
  await page.reload();
  await walkTo(page, spot("persimmon", 0).x);
  await expect(page.locator("[data-hidden=persimmon]")).toHaveText("?");
  await expect(note(page)).toContainText("This one says ka.");
  await expect(note(page)).not.toContainText("か");
  await note(page).getByRole("button", { name: "Write ka" }).click();
  await expect(page.getByTestId("guide")).toHaveCount(0);

  // With help it does not count yet.
  await panel(page).getByRole("button", { name: "Show me" }).click();
  await write(page, "か", isMobile);
  await expect(panel(page)).toContainText("Once more, without help");
  await panel(page).getByRole("button", { name: "Start again" }).click();
  await write(page, "か", isMobile);
  await expect(panel(page)).toContainText("You found it!");
});

test("a letter on a roof is only reached from the roof", async ({ page, isMobile }) => {
  test.skip(isMobile, "Keyboard");
  await page.goto("/street");
  // Onto the crate, then onto the roof.
  await walkTo(page, 90);
  await page.keyboard.press("ArrowUp");
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "jump");
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand");
  await expect(note(page).filter({ hasText: "a hidden letter!" })).toHaveCount(0);
  await page.keyboard.down("ArrowRight");
  await page.keyboard.press("ArrowUp");
  await page.waitForTimeout(480);
  await page.keyboard.up("ArrowRight");
  await expect(note(page)).toContainText("a hidden letter!");
  await expect(note(page)).toContainText("あ");
  await page.keyboard.press("Enter");
  await expect(square(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel(page)).toHaveCount(0);
  // Down on the ground the house is there again.
  await page.keyboard.press("ArrowDown");
  await expect(note(page)).toContainText("いえ");
});

test("voiced letters hide in the town", async ({ page }) => {
  await page.goto("/street?at=town");
  await expect(page.locator("[data-hidden]")).toHaveCount(5);
  await walkTo(page, spot("town-pa", 0).x, TOWN.width);
  await expect(note(page)).toContainText("ぱ");
});

for (const [name, size] of Object.entries({ "held sideways": { width: 793, height: 226 }, "held upright, with the picture turned": { width: 360, height: 640 } })) {
  test(`on a phone ${name} the letter fits the screen and takes a finger`, async ({ page, isMobile }) => {
    test.skip(!isMobile, "Phones only");
    await page.setViewportSize(size);
    await page.goto("/street");
    const upright = size.height > size.width;
    if (upright) {
      await walkTo(page, spot("persimmon", 0).x);
      await page.getByRole("button", { name: "Play", exact: true }).tap();
      // The full screen opens where Tama started.
    }
    await expect(page.getByRole("dialog", { name: "The street, full screen" })).toBeVisible();
    await expect(note(page)).toBeInViewport();
    await page.keyboard.down("ArrowRight");
    await expect(note(page)).toContainText("a hidden letter!", { timeout: 15_000 });
    await page.keyboard.up("ArrowRight");
    await page.getByRole("button", { name: "Write it" }).tap();
    await allInView(page);
    const box = (await square(page).boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThan(180);
    for (const stroke of referenceStrokes("か")) {
      await drawWithFinger(page, square(page), upright ? stroke.map(([x, y]) => [109 - y, x]) : stroke);
    }
    await expect(panel(page)).toContainText("You found it!");
    await allInView(page);
    await panel(page).getByRole("button", { name: "Done" }).tap();
    await expect(panel(page)).toHaveCount(0);
  });
}
