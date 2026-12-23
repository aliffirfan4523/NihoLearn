import { expect, test, type Page } from "@playwright/test";
import { signUp } from "../support/account";

const wayBack = (page: Page) => page.getByRole("link", { name: /Back to the (street|town)/ });
const menu = (page: Page, name: string) => page.getByRole("navigation", { name: "Main" }).filter({ visible: true }).getByRole("link", { name, exact: true });
const tama = (page: Page) => page.getByTestId("tama");

test.beforeEach(async ({ page }) => {
  await signUp(page.request);
});

test("after leaving for practice, one button leads back to the same spot", async ({ page }) => {
  await page.goto("/street");
  await expect(wayBack(page)).toHaveCount(0);
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(900);
  await page.keyboard.up("ArrowRight");
  await expect(tama(page)).toHaveAttribute("data-now", "stand");
  // The picture glides on for a moment after she stops.
  await page.waitForTimeout(700);
  const before = (await tama(page).boundingBox())!;

  await menu(page, "Practice").click();
  await expect(page).toHaveURL(/\/practice$/);
  await wayBack(page).click();
  await expect(page).toHaveURL(/\/street$/);
  await expect(wayBack(page)).toHaveCount(0);
  await expect.poll(async () => Math.abs((await tama(page).boundingBox())!.x - before.x)).toBeLessThan(3);
});

test("from inside a house, both the button and the menu return to that house", async ({ page }) => {
  await page.goto("/street?house=house");
  await expect(tama(page)).toBeVisible();
  await menu(page, "Learn").click();
  await expect(page).toHaveURL(/\/path/);
  await expect(menu(page, "Street")).toHaveAttribute("href", "/street?house=house");
  await wayBack(page).click();
  await expect(page).toHaveURL(/house=house/);
});

test("a lesson opened from the street stops back to it", async ({ page }) => {
  await page.goto("/street?house=house");
  await expect(tama(page)).toBeVisible();
  await menu(page, "Practice").click();
  await expect(wayBack(page)).toBeVisible();
  await page.goto("/lesson");
  await page.getByRole("link", { name: /Street$/ }).click();
  await expect(page).toHaveURL(/house=house/);
});

test("choosing Today ends the trip", async ({ page }) => {
  await page.goto("/street?house=house");
  await expect(tama(page)).toBeVisible();
  await menu(page, "Today").click();
  await expect(page).toHaveURL(/\/$/);
  await menu(page, "Practice").click();
  await expect(page).toHaveURL(/\/practice$/);
  await expect(wayBack(page)).toHaveCount(0);
});

test("a street left full screen fills the screen again", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Phones only");
  await page.goto("/street");
  await page.getByRole("button", { name: "Play", exact: true }).tap();
  const screen = page.getByRole("dialog", { name: "The street, full screen" });
  await expect(screen).toBeVisible();
  // As if the learner had left from the full screen, by the gate to the path.
  await page.evaluate(() => sessionStorage.setItem("niholearn-street-spot", JSON.stringify({ address: "/street", x: 40, play: true })));
  await page.goto("/path");
  await wayBack(page).tap();
  await expect(screen).toBeVisible();
});
