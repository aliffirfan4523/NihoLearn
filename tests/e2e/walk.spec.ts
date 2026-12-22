import { expect, test, type Page } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";

const tamaX = async (page: Page) => (await page.getByTestId("tama").boundingBox())!.x;
/** The note next to Tama. The list of houses further down has links with similar names. */
const note = (page: Page) => page.locator("[data-note]");

test.beforeEach(async ({ page }) => {
  await signUp(page.request);
});

test("the keyboard walks Tama into a house and out again", async ({ page }) => {
  await page.goto("/street");
  await expect(note(page)).toBeInViewport();
  await expect(note(page)).toContainText("いえ");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/house=house/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("your house");

  await page.keyboard.down("ArrowRight");
  await expect(note(page)).toContainText("0 of 5 letters written");
  await expect(note(page)).toContainText("What could this be?");
  await page.keyboard.up("ArrowRight");

  await page.keyboard.down("KeyA");
  await expect(note(page)).toContainText("The door");
  await page.keyboard.up("KeyA");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/street$/);
  await expect(note(page)).toContainText("いえ");
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("your house");
});

test("Tama jumps and lands again", async ({ page }) => {
  await page.goto("/street");
  await expect(note(page)).toBeInViewport();
  const tama = page.getByTestId("tama");
  await page.keyboard.press("ArrowUp");
  await expect(tama).toHaveAttribute("data-now", "jump");
  await expect(tama).toHaveAttribute("data-now", "stand");
});

test("a tap on a house walks there and goes in", async ({ page, isMobile }) => {
  await page.goto("/street");
  await expect(note(page)).toBeInViewport();
  const stage = page.getByRole("group", { name: /^Your street/ });
  const box = (await stage.boundingBox())!;
  const unit = box.height / 92;
  const tama = (await page.getByTestId("tama").boundingBox())!;
  // On a computer the next house, 46 units along, is in view too.
  await stage.click({ position: { x: tama.x + tama.width / 2 - box.x + (isMobile ? 9 : 46) * unit, y: 62 * unit } });
  await expect(page).toHaveURL(isMobile ? /house=house/ : /house=persimmon/);
});

test("the arrows on the screen walk while they are held", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Shown on touch screens only");
  await page.goto("/street?house=house");
  await expect(note(page)).toBeInViewport();
  const before = await tamaX(page);
  const right = (await page.getByRole("button", { name: "Walk right" }).boundingBox())!;
  await page.mouse.move(right.x + 20, right.y + 20);
  await page.mouse.down();
  await expect.poll(() => tamaX(page)).toBeGreaterThan(before + 40);
  await page.mouse.up();
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand");
});

test("every house can be reached from the list", async ({ page }) => {
  await page.goto("/street");
  await page.getByRole("link", { name: "Go in to the bath house" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("the bath house");
  await expect(note(page)).toBeInViewport();
  expect(await axeFailures(page)).toEqual([]);
});

test("on a small phone every control is in view without scrolling", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Phones only");
  // A small phone with the browser's bars showing, then the same phone on its side.
  for (const size of [{ width: 360, height: 560 }, { width: 640, height: 360 }]) {
    await page.setViewportSize(size);
    for (const path of ["/street", "/street?house=house", "/street?house=riceCake"]) {
      await page.goto(path);
      await expect(note(page)).toBeInViewport();
      const menu = (await page.getByRole("navigation").filter({ visible: true }).last().boundingBox())!;
      const buttons = [note(page).getByRole("button"), ...["Walk left", "Walk right", "Jump"].map((name) => page.getByRole("button", { name }))];
      for (const button of buttons) {
        const box = (await button.boundingBox())!;
        expect(box.y, path).toBeGreaterThanOrEqual(0);
        expect(box.y + box.height, path).toBeLessThanOrEqual(menu.y);
      }
    }
  }
});
