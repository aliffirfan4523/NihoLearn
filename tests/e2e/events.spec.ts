import { expect, test, type Page } from "@playwright/test";
import { referenceStrokes } from "@/lib/strokes/judge";
import { eventOf, talkOfEvent } from "@/lib/street/events";
import { eventStandX } from "@/lib/street/event-places";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { drawWithFinger, drawWithMouse } from "../support/handwriting";
import { pressMap } from "../support/map";

const note = (page: Page) => page.locator("[data-note]");
const panel = (page: Page) => page.locator("[data-street-game]");
const button = (page: Page, name: string | RegExp) => panel(page).getByRole("button", { name });
const newYear = eventOf("new-year")!;

async function walkToHost(page: Page, area: "street" | "town") {
  await expect(note(page)).toBeInViewport();
  await pressMap(page, eventStandX(area)!);
  await expect(note(page)).toContainText("with the shrine maiden", { timeout: 20_000 });
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand", { timeout: 15_000 });
}
/** Every button of the panel can be pressed without scrolling. */
async function allInView(page: Page) {
  for (const one of await panel(page).getByRole("button").all()) await expect(one).toBeInViewport({ ratio: 1 });
}

test.beforeEach(async ({ page }) => {
  await signUp(page.request);
  await page.addInitScript(() => localStorage.setItem("niholearn-street-tutorial", "done"));
});

test("at New Year the street is dressed up and the host has a talk, a stamp and a fortune", async ({ page, isMobile }) => {
  test.setTimeout(120_000);
  await page.clock.setFixedTime(new Date("2027-01-02T10:00:00"));
  await page.goto("/street");
  await expect(page.locator("[data-event=new-year]")).toBeAttached();
  await walkToHost(page, "street");
  await page.screenshot({ path: `test-results/events/street-${isMobile ? "phone" : "desktop"}.png` });
  await page.keyboard.press("Enter");
  await expect(button(page, "Talk")).toBeVisible();
  await allInView(page);
  expect(await axeFailures(page)).toEqual([]);
  await page.screenshot({ path: `test-results/events/panel-${isMobile ? "phone" : "desktop"}.png` });

  await button(page, "Talk").click();
  for (const line of talkOfEvent(newYear)) {
    const reply = "answers" in line ? line.answers[0].reply : line.right;
    await expect(panel(page).locator("[data-balloon]")).toContainText(line.text.japanese);
    await panel(page).locator(".walk-replies button").filter({ hasText: reply.japanese }).click();
    await button(page, /^(Next|Finish)$/).click();
  }
  await expect(panel(page)).toContainText("+200 yen");
  await button(page, "Talk more").click();

  await button(page, "Words").click();
  await expect(panel(page)).toContainText("hatsumoude");
  await allInView(page);
  await button(page, "Back").click();

  await button(page, "Get the stamp").click();
  const letters = [...newYear.write.word];
  for (const [i, letter] of letters.entries()) {
    await expect(panel(page)).toContainText(`Letter ${i + 1} of ${letters.length}`);
    const square = panel(page).getByRole("img", { name: new RegExp(`Writing square for ${letter}`) });
    for (const stroke of referenceStrokes(letter)) await (isMobile ? drawWithFinger : drawWithMouse)(page, square, stroke);
    await button(page, i + 1 < letters.length ? "Next letter" : "Take the stamp").click();
  }
  await expect(panel(page)).toContainText("Stamp kept! +500 yen");
  await button(page, "Done").click();
  await expect(button(page, "Stamp kept ✓")).toBeVisible();

  await button(page, "Fortune").click();
  await button(page, "Draw").click();
  await expect(panel(page).getByRole("status")).toContainText(" yen");
  await button(page, "Back").click();
  await button(page, "Fortune").click();
  await expect(panel(page)).toContainText("Come back tomorrow");
  await button(page, "Close").click();

  await page.getByRole("button", { name: "Events of the year" }).click();
  await expect(panel(page)).toContainText("1 stamp kept.");
  await expect(panel(page).getByRole("list", { name: "Events" }).getByRole("listitem")).toHaveCount(14);
  await page.screenshot({ path: `test-results/events/year-${isMobile ? "phone" : "desktop"}.png` });
  await button(page, "Go to the town").click();
  await expect(page).toHaveURL(/at=town/);
  await walkToHost(page, "town");
  await page.screenshot({ path: `test-results/events/town-${isMobile ? "phone" : "desktop"}.png` });
});

test("a day without an event has no host, and ?event= gives a look ahead without rewards", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-04-20T10:00:00"));
  await page.goto("/street?at=town");
  await expect(note(page)).toBeVisible();
  await expect(page.locator("[data-event]")).toHaveCount(0);
  await page.getByRole("button", { name: "Events of the year" }).click();
  await expect(panel(page)).toContainText("Next:");
  await expect(panel(page)).toContainText("Children's Day");

  await page.goto("/street?at=town&event=tanabata");
  await expect(page.locator("[data-event=tanabata]")).toBeAttached();
});

test("on small phones every button of an event is on the screen", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.clock.setFixedTime(new Date("2027-01-02T10:00:00"));
  for (const size of [{ width: 360, height: 640 }, { width: 793, height: 226 }]) {
    await page.setViewportSize(size);
    await page.goto("/street?at=town");
    await walkToHost(page, "town");
    await note(page).getByRole("button", { name: "Join in" }).or(page.getByRole("button", { name: "Join in" })).first().click();
    await allInView(page);
    await page.screenshot({ path: `test-results/events/small-${size.width}.png` });
    await button(page, "Talk").click();
    await expect(panel(page).locator("[data-balloon]")).toBeInViewport({ ratio: 1 });
    await page.screenshot({ path: `test-results/events/small-talk-${size.width}.png` });
    await button(page, "Close").click();
  }
});
