import { expect, test, type Page } from "@playwright/test";
import { weatherOf } from "@/lib/street/sky";
import { START } from "@/lib/street/save";
import { talksOf } from "@/lib/street/talks/read";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { pressMap } from "../support/map";
import { openSettings } from "../support/settings";

const note = (page: Page) => page.locator("[data-note]");
const panel = (page: Page) => page.locator("[data-street-game]");
const speak = (page: Page) => panel(page).getByRole("button", { name: "Speak your reply" });
const replies = (page: Page) => panel(page).getByRole("list", { name: "Your reply" });

/** A browser that hears whatever the test puts in window.heard. Playwright's Chrome cannot listen for real. */
const fakeEars = (page: Page) =>
  page.addInitScript(() => {
    class Ears {
      onresult: ((event: unknown) => void) | null = null;
      onerror: ((event: { error: string }) => void) | null = null;
      onend: (() => void) | null = null;
      start() {
        const { heard, trouble } = window as unknown as { heard?: string; trouble?: string };
        setTimeout(() => {
          if (trouble) this.onerror?.({ error: trouble });
          else if (heard) this.onresult?.({ results: [[{ transcript: heard }]] });
          this.onend?.();
        }, 50);
      }
      stop() {}
      abort() {}
    }
    Object.assign(window, { SpeechRecognition: Ears });
  });
const hear = (page: Page, heard: string, trouble = "") => page.evaluate((set) => Object.assign(window, set), { heard, trouble });

async function walkOnMap(page: Page, x: number, text: string) {
  await expect(note(page)).toBeInViewport();
  await pressMap(page, x);
  await expect(note(page)).toContainText(text, { timeout: 15_000 });
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand", { timeout: 15_000 });
}
/** The words, the replies and every button can be seen at once. */
async function fits(page: Page) {
  for (const button of await panel(page).getByRole("button").all()) await expect(button).toBeInViewport({ ratio: 1 });
  const balloon = panel(page).locator("[data-balloon]");
  await expect(balloon).toBeInViewport({ ratio: 1 });
  // Nothing of the box below may cover the words.
  await expect(async () => {
    const words = (await balloon.boundingBox())!;
    const name = (await panel(page).locator(".walk-who").boundingBox())!;
    const overlap = Math.min(words.x + words.width, name.x + name.width) > Math.max(words.x, name.x) && words.y + words.height > name.y;
    expect(overlap).toBe(false);
  }).toPass({ timeout: 3000 });
}

async function talkToGranny(page: Page) {
  await page.request.put("/api/town", { data: { ...START, rev: 10, friends: {} } });
  await page.goto("/street");
  await walkOnMap(page, 77, "えを ください。");
  await page.keyboard.press("t");
}

// A sunny noon: granny only says "nice weather today" when it is one.
const SUNNY_NOON = Array.from({ length: 31 }, (_, i) => new Date(2027, 0, i + 1, 12)).find((date) => weatherOf(date) === "sunny")!;

test.beforeEach(async ({ page }) => {
  await signUp(page.request);
  await page.clock.setFixedTime(SUNNY_NOON);
  await page.addInitScript(() => localStorage.setItem("niholearn-street-tutorial", "done"));
});

const SIZES = {
  "as usual": null,
  "on a small phone": { width: 360, height: 640 },
  "sideways under the browser's bars": { width: 793, height: 226 },
};
for (const [how, size] of Object.entries(SIZES)) {
  test(`a reply can be said out loud, ${how}`, async ({ page, isMobile }, info) => {
    test.skip(!isMobile && size !== null, "Phones only");
    test.slow();
    if (size) await page.setViewportSize(size);
    await fakeEars(page);
    await talkToGranny(page);
    const [first] = talksOf("granny").find(({ id }) => id === "the-weather")!.lines;
    const reply = "answers" in first ? first.answers[0].reply : first.right;
    await fits(page);

    // The first press only says where the voice goes.
    await hear(page, reply.japanese);
    await speak(page).click();
    await expect(panel(page)).toContainText("Google, Microsoft or Apple");
    await fits(page);
    await page.screenshot({ path: info.outputPath("notice.png") });
    await panel(page).getByRole("button", { name: "Not now" }).click();
    await expect(replies(page)).toBeVisible();

    // Something else is heard: the talk waits.
    await hear(page, "おやすみなさい");
    await speak(page).click();
    await panel(page).getByRole("button", { name: "Use the microphone" }).click();
    await expect(panel(page)).toContainText("I heard 「おやすみなさい」");
    await fits(page);
    await page.screenshot({ path: info.outputPath("heard.png") });
    expect(await axeFailures(page)).toEqual([]);

    await hear(page, "", "not-allowed");
    await speak(page).click();
    await expect(panel(page)).toContainText("The microphone is blocked.");

    await hear(page, reply.japanese);
    await speak(page).click();
    await expect(panel(page)).toContainText("answers" in first ? "You said" : "That fits.");
    await expect(speak(page)).toBeHidden();
    await fits(page);
  });
}

test("speaking can be turned off, and kanji are read", async ({ page }) => {
  const read = await page.request.post("/api/speech/reading", { data: { texts: ["今日はいい天気ですね"] } });
  expect(await read.json()).toEqual({ readings: ["キョウはいいテンキですね"] });
  await fakeEars(page);
  await openSettings(page, "Sound");
  await page.getByRole("switch", { name: "Speak your replies" }).click();
  await talkToGranny(page);
  await expect(replies(page)).toBeVisible();
  await expect(speak(page)).toBeHidden();
});
