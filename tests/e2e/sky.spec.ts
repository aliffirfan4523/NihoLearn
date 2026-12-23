import { expect, test, type Page } from "@playwright/test";
import { TIME_WORDS, weatherOf, WEATHER_WORDS, type Time, type Weather } from "@/lib/street/sky";
import { skyTalk } from "@/lib/street/talks/weather";
import { START } from "@/lib/street/save";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { pressMap } from "../support/map";

const HOURS: Record<Time, number> = { morning: 7, day: 12, evening: 17, night: 21 };
/** The first day of January 2027 on which this hour has this weather. */
function when(time: Time, weather: Weather): Date {
  for (let day = 1; day <= 31; day++) {
    const date = new Date(2027, 0, day, HOURS[time]);
    if (weatherOf(date) === weather) return date;
  }
  throw new Error(`No ${weather} ${time} in January`);
}
const walk = (page: Page) => page.locator(".walk");
const panel = (page: Page) => page.locator("[data-street-game]");

test.beforeEach(async ({ page }) => {
  await signUp(page.request);
  await page.addInitScript(() => localStorage.setItem("niholearn-street-tutorial", "done"));
});

test("the street follows the clock and the weather", async ({ page }) => {
  await page.clock.setFixedTime(when("night", "snow"));
  await page.goto("/street");
  await expect(walk(page)).toHaveAttribute("data-time", "night");
  await expect(walk(page)).toHaveAttribute("data-weather", "snow");
  await expect(page.getByTestId("falling")).toBeVisible();
  await expect(walk(page).locator(".sky-sun")).toBeHidden();
  const chip = page.locator("[data-sky]");
  await expect(chip).toContainText(WEATHER_WORDS.snow.kana);
  await expect(chip).toBeInViewport({ ratio: 1 });
  await chip.click();
  await expect(page.getByRole("status").filter({ hasText: `${TIME_WORDS.night.romaji}, night` })).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);
});

test("a sunny noon stays bright with the night theme on, and indoors nothing falls", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.clock.setFixedTime(when("day", "sunny"));
  await page.goto("/street");
  await expect(walk(page)).toHaveAttribute("data-time", "day");
  await expect(walk(page).locator(".sky-sun")).toBeVisible();
  await expect(walk(page).locator(".town-stars")).toBeHidden();
  await expect(page.getByTestId("falling")).toHaveCount(0);

  await page.clock.setFixedTime(when("day", "rain"));
  await page.goto("/street?house=bath");
  await expect(walk(page)).toHaveAttribute("data-time", "day");
  await expect(walk(page)).not.toHaveAttribute("data-weather", /./);
  await expect(page.getByTestId("falling")).toHaveCount(0);
});

for (const [how, size] of Object.entries({ "as usual": null, "on a small phone": { width: 360, height: 640 }, "sideways under the browser's bars": { width: 793, height: 226 } })) {
  test(`people outside talk about the weather they are standing in, ${how}`, async ({ page, isMobile }) => {
    test.skip(!isMobile && size !== null, "Phones only");
    test.slow();
    if (size) await page.setViewportSize(size);
    await page.clock.setFixedTime(when("evening", "rain"));
    expect((await page.request.put("/api/town", { data: { ...START, rev: 10, friends: { granny: 3 } } })).ok()).toBe(true);
    await page.goto("/street");
    const note = page.locator("[data-note]");
    await expect(note).toBeInViewport();
    const map = page.locator("[data-map]");
    const box = (await map.boundingBox())!;
    await map.click({ position: { x: (box.width * 77) / 640, y: box.height / 2 } });
    await expect(note).toContainText("えを ください。", { timeout: 15_000 });
    await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand", { timeout: 15_000 });
    await page.keyboard.press("t");
    const topics = panel(page).getByRole("list", { name: "Things to talk about" });
    // It rains, so she does not say what a nice day it is.
    await expect(topics.getByRole("button", { name: /^The weather/ })).toHaveCount(0);
    await topics.getByRole("button", { name: /^Outside right now/ }).click();
    for (const [i, line] of skyTalk({ weather: "rain", time: "evening" }, false).entries()) {
      if (!("right" in line)) throw new Error("one reply should fit");
      await expect(panel(page).locator("[data-balloon]")).toContainText(line.text.japanese);
      await panel(page).getByRole("list", { name: "Your reply" }).getByRole("button", { name: line.right!.japanese }).click();
      await expect(panel(page)).toContainText("That fits.");
      for (const button of await panel(page).getByRole("button").all()) await expect(button).toBeInViewport({ ratio: 1 });
      await panel(page).getByRole("button", { name: i ? "Finish" : "Next" }).click();
    }
    await expect(panel(page)).toContainText("2 of 2 right");
  });
}

test("the list of things to talk about fits a low screen for someone in town", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Phones only");
  await page.setViewportSize({ width: 793, height: 226 });
  await page.clock.setFixedTime(when("night", "rain"));
  expect((await page.request.put("/api/town", { data: { ...START, rev: 10, friends: { officer: 7, tanaka: 3 } } })).ok()).toBe(true);
  await page.goto("/street?place=police");
  await expect(page.locator("[data-note]")).toBeInViewport();
  await page.keyboard.down("ArrowRight");
  await expect(page.locator("[data-note]")).toContainText("police officer");
  await page.keyboard.up("ArrowRight");
  await page.keyboard.press("Enter");
  for (const button of await panel(page).getByRole("button").all()) await expect(button).toBeInViewport({ ratio: 1 });
  // Indoors the officer has no word about the sky.
  await expect(panel(page).getByRole("button", { name: /^Outside right now/ })).toHaveCount(0);

  await page.goto("/street?at=town");
  await expect(page.locator("[data-note]")).toBeInViewport();
  await pressMap(page, 160);
  await expect(page.locator("[data-note]")).toContainText("Tanaka", { timeout: 15_000 });
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand", { timeout: 15_000 });
  await page.keyboard.press("Enter");
  await expect(panel(page).getByRole("button", { name: /^Outside right now/ })).toBeInViewport({ ratio: 1 });
  for (const button of await panel(page).getByRole("button").all()) await expect(button).toBeInViewport({ ratio: 1 });
  const [words, box] = [(await panel(page).locator("[data-balloon]").boundingBox())!, (await panel(page).locator(".walk-box-inside").boundingBox())!];
  expect(box.y - words.y - words.height).toBeGreaterThan(0);
  await page.screenshot({ path: "test-results/sky-topics.png" });
});
