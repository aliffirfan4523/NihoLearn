import { expect, test, type Page } from "@playwright/test";
import { MAPS } from "@/lib/street/street-map";
import { signUp } from "../support/account";
import { pressMap } from "../support/map";
import { axeFailures } from "../support/axe";
import { standingIn } from "../support/street";

const note = (page: Page) => page.locator("[data-note]");
const panel = (page: Page) => page.locator("[data-street-game]");
const title = (page: Page) => page.getByRole("heading", { level: 1 });

async function walkOnMap(page: Page, x: number, text: string) {
  await expect(note(page)).toBeInViewport();
  await pressMap(page, x);
  await expect(note(page)).toContainText(text, { timeout: 15_000 });
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand", { timeout: 15_000 });
}
async function allInView(page: Page) {
  for (const button of await panel(page).getByRole("button").all()) await expect(button).toBeInViewport({ ratio: 1 });
}

test.beforeEach(async ({ page }) => {
  await signUp(page.request);
  await page.addInitScript(() => localStorage.setItem("niholearn-street-tutorial", "done"));
});

const SIZES = {
  "as usual": null,
  "on a small phone": { width: 360, height: 640 },
  "sideways under the browser's bars": { width: 793, height: 226 },
};
for (const [how, size] of Object.entries(SIZES)) {
  test(`the train stops at every place, ${how}`, async ({ page, isMobile }) => {
    test.skip(!isMobile && size !== null, "Phones only");
    if (size) await page.setViewportSize(size);
    await page.goto("/street?at=town");
    for (const [name, address] of [["Katakana street", /at=katakana/], ["Kanji town", /at=kanji/], ["The seaside", /at=seaside/], ["Your street", /\/street$/], ["The town", /at=town/]] as const) {
      await expect(note(page)).toContainText("The train stops at five places.");
      await expect(note(page)).toBeInViewport();
      await page.keyboard.press("Enter");
      await expect(panel(page).getByRole("list", { name: "Stops" }).getByRole("button")).toHaveCount(5);
      await allInView(page);
      if (name === "Kanji town") expect(await axeFailures(page)).toEqual([]);
      await panel(page).getByRole("button", { name }).click();
      await expect(page).toHaveURL(address);
      await expect(panel(page)).toHaveCount(0);
    }
  });

  test(`a kanji house asks how its words are read, ${how}`, async ({ page, isMobile }) => {
    test.skip(!isMobile && size !== null, "Phones only");
    if (size) await page.setViewportSize(size);
    await page.goto("/street?house=mountain");
    await expect(title(page)).toContainText("the mountain hut");
    await expect(note(page)).toBeInViewport();
    await page.keyboard.down("ArrowRight");
    await expect(note(page)).toContainText("The mountain guide", { timeout: 15_000 });
    await page.keyboard.up("ArrowRight");
    await page.keyboard.press("Enter");
    const readings: Record<string, string> = { 山: "やま", 川: "かわ", 木: "き" };
    for (let turn = 0; turn < 3; turn++) {
      await expect(panel(page)).toContainText(`${turn + 1} of 3`);
      const line = await panel(page).locator('[lang="ja"]').filter({ hasText: /よみますか/ }).first().innerText();
      await allInView(page);
      if (turn === 0) expect(await axeFailures(page)).toEqual([]);
      await panel(page).getByRole("list", { name: "Your reply" }).getByRole("button").filter({ has: page.getByText(readings[line[0]], { exact: true }) }).click();
      await expect(panel(page)).toContainText("That fits.");
      await allInView(page);
      await panel(page).getByRole("button", { name: /^(Next|Finish)$/ }).click();
    }
    await expect(panel(page)).toContainText("+3 friendship");
  });
}

test("a beginner finds a job, a house and the way out on Katakana street", async ({ page }) => {
  await page.goto("/street?at=katakana");
  await expect(title(page)).toContainText("the katakana street");
  expect(await axeFailures(page)).toEqual([]);
  const { houses } = MAPS.katakana;
  await walkOnMap(page, houses[0].x, "ウエア");
  await expect(note(page)).toContainText("uea, sportswear");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/house=wear/);
  await expect(title(page)).toContainText("the sportswear shop");
  await expect(note(page)).toContainText("The door");
  await standingIn(page, "Inside the sportswear shop");
  // Out of the door is the street the house stands on.
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/at=katakana/);
  await expect(note(page)).toContainText("ウエア");
});

test("the list of houses belongs to the street, and leads to the others", async ({ page }) => {
  await page.goto("/street?at=kanji");
  await page.getByRole("button", { name: "Houses", exact: true }).click();
  await expect(page.getByText("the mountain hut").filter({ visible: true }).first()).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);
  await page.getByRole("link", { name: /Katakana street/ }).filter({ visible: true }).click();
  // Another whole street to draw: with every core busy this can take longer than the usual five seconds.
  await expect(page).toHaveURL(/at=katakana/, { timeout: 20_000 });
  await expect(title(page)).toContainText("the katakana street");
});
