import { expect, test, type Page } from "@playwright/test";
import { signUp } from "../support/account";
import { pressMap } from "../support/map";
import { axeFailures } from "../support/axe";

const note = (page: Page) => page.locator("[data-note]");
const tama = (page: Page) => page.getByTestId("tama");

async function meet(page: Page, x: number) {
  await expect(note(page)).toBeInViewport();
  await pressMap(page, x);
  await expect(note(page)).toContainText("says a cat", { timeout: 15_000 });
  await note(page).getByRole("button", { name: "Say hello" }).click();
}

test.beforeEach(async ({ page }) => {
  await signUp(page.request);
  await page.addInitScript(() => localStorage.setItem("niholearn-street-tutorial", "done"));
});

test("say hello to a cat, walk as it, then be Tama again", async ({ page }) => {
  await page.goto("/street");
  await expect(tama(page)).toHaveAttribute("data-cat", "tama");
  const shot = async (name: string) => process.env.SHOTS && (await page.screenshot({ path: `${process.env.SHOTS}/${name}-${test.info().project.name}.png` }));
  await expect(page.locator("[data-stray=kinako]")).toHaveCount(1);
  const meow = page.waitForResponse((response) => response.url().endsWith("/meows/kinako.mp3") && response.ok());
  await meet(page, 129);
  await meow;
  await shot("meet");
  const panel = page.getByRole("group", { name: "This is Kinako" });
  await expect(panel).toContainText("きなこ");
  expect(await axeFailures(page)).toEqual([]);
  await panel.getByRole("button", { name: "Play as Kinako" }).click();
  await expect(tama(page)).toHaveAttribute("data-cat", "kinako");
  // It is no longer waiting where it was.
  await expect(page.locator("[data-stray=kinako]")).toHaveCount(0);

  await shot("street");
  // Still Kinako after the page is opened again.
  await page.reload();
  await expect(tama(page)).toHaveAttribute("data-cat", "kinako");

  await page.getByRole("button", { name: /^Your bag/ }).click();
  const bag = page.getByRole("group", { name: /^Your bag/ });
  await expect(bag).toContainText("Cats: 1 of 8 met");
  expect(await axeFailures(page)).toEqual([]);
  await shot("bag");
  await bag.getByRole("button", { name: "Play as Tama" }).click();
  await expect(tama(page)).toHaveAttribute("data-cat", "tama");
  await expect(page.locator("[data-stray=kinako]")).toHaveCount(1);
});

test("the cat and its button fit a phone held sideways", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Phones only");
  await page.setViewportSize({ width: 793, height: 226 });
  await page.goto("/street");
  await expect(note(page)).toBeInViewport();
  await pressMap(page, 129);
  await expect(note(page)).toContainText("says a cat", { timeout: 15_000 });
  await page.getByRole("button", { name: "Say hello" }).tap();
  const panel = page.getByRole("group", { name: "This is Kinako" });
  await expect(panel).toBeInViewport({ ratio: 1 });
  const play = page.getByRole("button", { name: "Play as Kinako" });
  await expect(play).toBeInViewport({ ratio: 0.99 });
  await expect(panel.getByRole("button", { name: "Close" })).toBeInViewport({ ratio: 0.99 });
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/sideways.png` });
  await play.tap();
  await expect(tama(page)).toHaveAttribute("data-cat", "kinako");
});
