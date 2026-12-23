import { expect, test, type Page } from "@playwright/test";
import { weatherOf } from "@/lib/street/sky";
import type { LookId } from "@/lib/street/people-art";
import { START, type TownSave } from "@/lib/street/save";
import { STREET } from "@/lib/street/street-map";
import { talksOf } from "@/lib/street/talks/read";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";

const note = (page: Page) => page.locator("[data-note]");
const panel = (page: Page) => page.locator("[data-street-game]");
const balloon = (page: Page) => panel(page).locator("[data-balloon]");

async function walkOnMap(page: Page, x: number, text: string) {
  await expect(note(page)).toBeInViewport();
  const map = page.locator("[data-map]");
  const box = (await map.boundingBox())!;
  await map.click({ position: { x: (box.width * x) / STREET.width, y: box.height / 2 } });
  await expect(note(page)).toContainText(text, { timeout: 15_000 });
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand", { timeout: 15_000 });
}
async function walkToHost(page: Page, text: string) {
  await expect(note(page)).toBeInViewport();
  await page.keyboard.down("ArrowRight");
  await expect(note(page)).toContainText(text);
  await page.keyboard.up("ArrowRight");
}
/** The words, the face under them and the replies can all be seen. */
async function fits(page: Page) {
  for (const button of await panel(page).getByRole("button").all()) await expect(button).toBeInViewport({ ratio: 1 });
  await expect(balloon(page)).toBeInViewport({ ratio: 1 });
  await expect(async () => {
    const [words, box] = [(await balloon(page).boundingBox())!, (await panel(page).locator(".walk-box-inside").boundingBox())!];
    expect(box.y - (words.y + words.height)).toBeGreaterThan(40);
  }).toPass({ timeout: 3000 });
}
/** Goes through a talk, with the first of two replies that both fit. */
async function goThrough(page: Page, who: LookId, id: string) {
  const { lines } = talksOf(who).find((talk) => talk.id === id)!;
  for (const [i, line] of lines.entries()) {
    await expect(balloon(page)).toContainText(line.text.japanese);
    await fits(page);
    const reply = "answers" in line ? line.answers[0].reply : line.right;
    await panel(page).getByRole("list", { name: "Your reply" }).getByRole("button", { name: reply.japanese }).click();
    if ("answers" in line) {
      await expect(balloon(page)).toContainText(line.answers[0].then.japanese);
      await expect(balloon(page)).toContainText(line.answers[0].then.english);
      await expect(panel(page)).toContainText("You said");
    } else await expect(panel(page)).toContainText("That fits.");
    await fits(page);
    await panel(page).getByRole("button", { name: i === lines.length - 1 ? "Finish" : "Next" }).click();
  }
}
const haveSave = async (page: Page, save: Partial<TownSave>) => {
  const res = await page.request.put("/api/town", { data: { ...START, rev: 10, ...save } });
  expect(res.ok(), `${res.status()} ${await res.text()}`).toBe(true);
};

const SUNNY_NOON = Array.from({ length: 31 }, (_, i) => new Date(2027, 0, i + 1, 12)).find((date) => weatherOf(date) === "sunny")!;

test.beforeEach(async ({ page }) => {
  await signUp(page.request);
  // A sunny noon: granny only says "nice weather today" when it is one.
  await page.clock.setFixedTime(SUNNY_NOON);
  await page.addInitScript(() => localStorage.setItem("niholearn-street-tutorial", "done"));
});

const SIZES = {
  "as usual": null,
  "on a small phone": { width: 360, height: 640 },
  "sideways under the browser's bars": { width: 793, height: 226 },
};
for (const [how, size] of Object.entries(SIZES)) {
  test(`someone on the street has more to say as a better friend, ${how}`, async ({ page, isMobile }) => {
    test.skip(!isMobile && size !== null, "Phones only");
    test.slow();
    if (size) await page.setViewportSize(size);
    await page.goto("/street");
    await walkOnMap(page, 77, "えを ください。");
    // The job stays the first thing to do.
    await expect(note(page).getByRole("button", { name: "Talk" })).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("t");
    await goThrough(page, "granny", "the-weather");
    await expect(panel(page)).toContainText("3 of 3 right");
    await expect(panel(page)).toContainText("+3 friendship");
    for (const button of await panel(page).getByRole("button").all()) await expect(button).toBeInViewport({ ratio: 1 });

    await panel(page).getByRole("button", { name: "Talk more" }).click();
    const topics = panel(page).getByRole("list", { name: "Things to talk about" });
    await expect(topics.getByRole("button", { name: /^The weather/ })).toContainText("Done");
    await expect(topics.getByRole("button", { name: /^Her garden/ })).toContainText("New");
    await fits(page);
    expect(await axeFailures(page)).toEqual([]);
    await topics.getByRole("button", { name: /^Her garden/ }).click();
    await goThrough(page, "granny", "her-garden");
    // Something new still counts a little on the same day.
    await expect(panel(page)).toContainText("+1 friendship");
    await panel(page).getByRole("button", { name: "Done" }).click();
    await expect(note(page)).toContainText("えを ください。");
  });

  test(`a good friend opens up, ${how}`, async ({ page, isMobile }) => {
    test.skip(!isMobile && size !== null, "Phones only");
    test.slow();
    if (size) await page.setViewportSize(size);
    await haveSave(page, { friends: { officer: 7, kuroda: 14, "host-castle": 7 } });
    await page.goto("/street?place=police");
    await walkToHost(page, "police officer");
    await page.keyboard.press("Enter");
    const topics = panel(page).getByRole("list", { name: "Things to talk about" });
    await expect(topics.getByRole("button", { name: /^Why the officer joined/ })).toBeDisabled();
    await expect(topics.getByRole("button", { name: /^Why the officer joined/ })).toContainText("good friend");
    await fits(page);
    await topics.getByRole("button", { name: /^A quiet day/ }).click();
    await goThrough(page, "officer", "a-quiet-day");
    await panel(page).getByRole("button", { name: "Done" }).click();

    // A shopkeeper or a kanji host has a chat besides the game.
    await page.goto("/street?house=castle");
    await walkToHost(page, "The lord of the castle");
    await note(page).getByRole("button", { name: "Talk" }).click();
    await goThrough(page, "host-castle", "the-lord-is-bored");
    await expect(panel(page)).toContainText("+3 friendship");
  });
}

test("talks that were answered well are kept with the account", async ({ page }) => {
  await haveSave(page, { friends: { granny: 3 }, heard: ["granny the-weather"] });
  await page.goto("/street");
  await walkOnMap(page, 77, "えを ください。");
  await page.keyboard.press("t");
  await expect(panel(page).getByRole("button", { name: /^The weather/ })).toContainText("Done");
  await panel(page).getByRole("button", { name: /^Her garden/ }).click();
  await goThrough(page, "granny", "her-garden");
  await expect.poll(async () => ((await (await page.request.get("/api/user/data")).json()) as { town: TownSave }).town.heard).toEqual(["granny the-weather", "granny her-garden"]);
});
