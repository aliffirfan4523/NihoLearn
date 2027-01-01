import { expect, test, type Page } from "@playwright/test";
import { signUp } from "../support/account";
import { pressMap } from "../support/map";
import { axeFailures } from "../support/axe";
import { standingIn } from "../support/street";

/** The note next to Tama. The list of houses has links with similar names. */
const note = (page: Page) => page.locator("[data-note]");

/** Presses the map where something stands on the street, and waits until Tama is there. */
async function walkOnMap(page: Page, x: number) {
  await pressMap(page, x);
  await expect(page.getByTestId("tama")).not.toHaveAttribute("data-now", "stand");
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand");
}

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

  await standingIn(page, "Inside your house");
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
  const tama = (await page.getByTestId("tama").boundingBox())!;
  const unit = tama.height / 12.9;
  // On a computer the next house, 46 units along, is in view too.
  await stage.click({ position: { x: tama.x + tama.width / 2 - box.x + (isMobile ? 9 : 46) * unit, y: tama.y + tama.height / 2 - box.y } });
  await expect(page).toHaveURL(isMobile ? /house=house/ : /house=persimmon/);
});

const HELD = {
  upright: { width: 360, height: 640 },
  sideways: { width: 640, height: 360 },
  // Measured on a real phone: the browser's own bars leave this much.
  "sideways under the browser's bars": { width: 793, height: 226 },
};
for (const [held, size] of Object.entries(HELD)) {
  test(`a phone held ${held} plays on the full screen, with a tutorial the first time`, async ({ page, isMobile }) => {
    test.skip(!isMobile, "Phones only");
    await page.setViewportSize(size);
    await page.goto("/street");
    // Held sideways it opens by itself.
    if (held === "upright") await page.getByRole("button", { name: "Play", exact: true }).tap();
    const screen = page.getByRole("dialog", { name: "The street, full screen" });
    await expect(screen).toBeVisible();
    await expect.poll(() => screen.boundingBox()).toMatchObject({ x: 0, y: 0, ...size });
    const tutorial = page.locator("[data-tutorial]");
    await expect(tutorial).toContainText("Push the stick");

    // Wait for Tama to be put in place, which is when the screen has its size.
    await expect(note(page)).toBeInViewport({ ratio: 1 });
    const stick = (await page.getByRole("img", { name: /^Joystick/ }).boundingBox())!;
    const middle = { x: stick.x + stick.width / 2, y: stick.y + stick.height / 2 };
    // Along the long side of the phone, whichever way it is held.
    const push = held === "upright" ? { x: middle.x, y: middle.y + 30 } : { x: middle.x + 30, y: middle.y };
    // Short pushes: Tama passes the house in half a second, too fast to let go in time on a busy machine.
    await expect(async () => {
      await page.mouse.move(middle.x, middle.y);
      await page.mouse.down();
      await page.mouse.move(push.x, push.y);
      await page.waitForTimeout(80);
      await page.mouse.up();
      await expect(note(page)).toContainText("かき", { timeout: 300 });
    }).toPass({ intervals: [0], timeout: 30_000 });
    await expect(tutorial).toContainText("Press Jump");
    await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand");

    await page.getByRole("button", { name: "Jump" }).tap();
    await expect(tutorial).toContainText("press Go in");
    for (const button of await screen.getByRole("button").all()) await expect(button).toBeInViewport({ ratio: 1 });
    await expect(tutorial).toBeInViewport({ ratio: 1 });
    expect(await axeFailures(page)).toEqual([]);

    await page.getByRole("button", { name: "Go in", exact: true }).tap();
    await expect(page).toHaveURL(/house=persimmon/);
    await expect(tutorial).toContainText("The door is on the left");
    await page.getByRole("button", { name: "Got it" }).tap();
    await expect(tutorial).toHaveCount(0);
    await page.getByRole("button", { name: "Leave the full screen" }).tap();
    await expect(screen).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Play", exact: true })).toBeInViewport();
    await page.reload();
    if (held === "upright") await page.getByRole("button", { name: "Play", exact: true }).tap();
    await expect(note(page)).toBeInViewport();
    await expect(tutorial).toHaveCount(0);
  });
}

test("the keyboard tutorial follows what the learner does and shows once", async ({ page, isMobile }) => {
  test.skip(isMobile, "Computers only");
  await page.goto("/street");
  const tutorial = page.locator("[data-tutorial]");
  await expect(tutorial).toContainText("Walk with A and D");
  await page.keyboard.press("ArrowUp");
  await expect(tutorial).toContainText("Walk with A and D");
  await page.keyboard.down("ArrowRight");
  await expect(tutorial).toContainText("Jump with");
  await expect(note(page)).toContainText("かき");
  await page.keyboard.up("ArrowRight");
  await page.keyboard.press("Space");
  await expect(tutorial).toContainText("press Enter to go in");
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand");
  // However far the walk went, end it by the first house.
  await walkOnMap(page, 110);
  await expect(note(page)).toContainText("いえ");
  await page.keyboard.press("Enter");
  await expect(tutorial).toContainText("The door is on the left");
  await tutorial.getByRole("button", { name: "Got it" }).click();
  await page.goto("/street");
  await expect(note(page)).toBeInViewport();
  await expect(tutorial).toHaveCount(0);
  await page.getByRole("button", { name: "How to play" }).click();
  await expect(tutorial).toContainText("Walk with A and D");
});

test("every house can be reached from the list", async ({ page }) => {
  await page.goto("/street");
  await expect(note(page)).toBeInViewport();
  await page.getByRole("button", { name: "Houses", exact: true }).click();
  const panel = page.getByRole("dialog", { name: "All the houses" });
  await expect(panel.getByRole("link", { name: "Write あ" })).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);
  // Keys do not move Tama behind the panel.
  await page.keyboard.press("ArrowUp");
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await page.getByRole("button", { name: "Houses", exact: true }).click();
  await panel.getByRole("link", { name: "Go in to the bath house" }).click();
  await expect(panel).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("the bath house");
  await expect(note(page)).toBeInViewport();
  expect(await axeFailures(page)).toEqual([]);
});

test("on a small phone every control is in view without scrolling", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Phones only");
  // A small phone with the browser's bars showing, then the same phone on its side.
  for (const size of [{ width: 360, height: 560 }, HELD.sideways, HELD["sideways under the browser's bars"]]) {
    await page.setViewportSize(size);
    for (const path of ["/street", "/street?house=house", "/street?house=riceCake"]) {
      await page.goto(path);
      if (size.width > size.height) await page.getByRole("button", { name: "Leave the full screen" }).tap();
      await expect(note(page)).toBeInViewport();
      const menu = (await page.getByRole("navigation").filter({ visible: true }).last().boundingBox())!;
      const buttons = [note(page).getByRole("button"), page.getByRole("button", { name: "Play", exact: true })];
      for (const button of buttons) {
        const box = (await button.boundingBox())!;
        expect(box.y, path).toBeGreaterThanOrEqual(0);
        expect(box.y + box.height, path).toBeLessThanOrEqual(menu.y);
      }
    }
  }
});

test("on a phone that has played before, every corner button is on the screen", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Phones only");
  // The finished tutorial brings the other buttons up beside "Houses".
  await page.addInitScript(() => localStorage.setItem("niholearn-street-tutorial", "done"));
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/street");
  await expect(note(page)).toBeInViewport();
  for (const name of ["Houses", "Quests", "Events of the year", "New town"]) {
    await expect(page.getByRole("button", { name }), name).toBeInViewport({ ratio: 1 });
  }
});

test("the street fills the page, and a press on the map walks there", async ({ page, isMobile }) => {
  await page.goto("/street");
  await expect(note(page)).toBeInViewport();
  const stage = (await page.getByRole("group", { name: /^Your street/ }).boundingBox())!;
  const { height, width } = page.viewportSize()!;
  const menu = (await page.getByRole("navigation").filter({ visible: true }).last().boundingBox())!;
  expect(stage.y).toBe(0);
  expect(stage.x + stage.width).toBe(width);
  // Down to the bottom of the window, or to the menu on a phone. The chosen item stands a little above the menu.
  expect(Math.abs(stage.height - (isMobile ? menu.y : height))).toBeLessThan(12);

  // And nothing below it.
  expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(0);

  await walkOnMap(page, 56);
  await expect(note(page)).toContainText("The path");
});

test("turning a phone sideways and back opens and closes the full screen", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Phones only");
  await page.setViewportSize(HELD.upright);
  await page.goto("/street");
  await expect(note(page)).toBeInViewport();
  const screen = page.getByRole("dialog", { name: "The street, full screen" });
  await expect(screen).toHaveCount(0);
  await page.setViewportSize(HELD.sideways);
  await expect(screen).toBeVisible();
  await page.getByRole("button", { name: "Leave the full screen" }).tap();
  await expect(screen).toHaveCount(0);
  await page.setViewportSize(HELD.upright);
  await page.setViewportSize(HELD.sideways);
  await expect(screen).toBeVisible();
  await page.setViewportSize(HELD.upright);
  await expect(screen).toHaveCount(0);
});
