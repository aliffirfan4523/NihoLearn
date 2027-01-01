import { expect, test, type Page } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { stories } from "../../lib/stories/stories";

// A short silent recording, so tests never call the outside voice services.
const silence = Buffer.concat([
  Buffer.from("RIFF"), Buffer.from([0x44, 0x03, 0, 0]), Buffer.from("WAVEfmt "),
  Buffer.from([16, 0, 0, 0, 1, 0, 1, 0, 0x40, 0x1f, 0, 0, 0x40, 0x1f, 0, 0, 1, 0, 8, 0]),
  Buffer.from("data"), Buffer.from([0x20, 0x03, 0, 0]), Buffer.alloc(800, 128),
]);
const SOUNDS = /\/api\/tts|\/voices\//;
const voice = (page: Page) =>
  page.route(SOUNDS, (route) => route.fulfill({ contentType: "audio/wav", body: silence }));

/** Taps a line of the story away from its words, in the strip above them. */
const tapLine = async (page: Page, n: number) => {
  const line = page.locator("main ol > li").nth(n - 1);
  await line.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await line.click({ position: { x: (await line.boundingBox())!.width - 8, y: 5 } });
};
const playStory = (page: Page) => page.getByRole("button", { name: "Play story", exact: true });
const pause = (page: Page) => page.getByRole("button", { name: "Pause", exact: true });

test.beforeEach(async ({ page }) => {
  await signUp(page.request);
  await voice(page);
});

test("a learner taps a word, saves it, and finds it saved next time", async ({ page }) => {
  await page.goto("/stories");
  await page.getByRole("link", { name: /Tama and Me/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("わたし");
  await expect(page.getByText(/not been checked by a fluent speaker/i)).toBeVisible();

  const word = page.getByRole("button", { name: "七時, new word" });
  await expect(word.locator("rt")).toHaveText(["しち", "じ"]);
  await word.click();
  const card = page.getByRole("region", { name: "Word" });
  await expect(card).toContainText("しちじ, shichiji");
  await expect(card).toContainText("7 o’clock");
  await expect(page.getByText("I wake up at 7:00 every morning.")).toBeVisible();
  await card.getByRole("button", { name: "Add to my reviews" }).click();
  await expect(card.getByText("In your reviews")).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "七時", exact: true }).click();
  await expect(card.getByText("In your reviews")).toBeVisible();
});

test("stories can be narrowed to one JLPT level, and the choice is there on the way back", async ({ page }) => {
  await page.goto("/stories");
  const books = page.getByRole("main").getByRole("listitem");
  const levels = page.getByRole("group", { name: "JLPT level" });
  // With every level on the page, each shelf shows three until asked for the rest.
  const shelves = new Set(stories.map((story) => story.level)).size;
  await expect(books).toHaveCount(shelves * 3);
  await page.getByRole("button", { name: /^Show all \d+ N5 stories$/ }).click();
  await expect(books).toHaveCount((shelves - 1) * 3 + stories.filter((story) => story.level === "N5").length);
  await page.getByRole("button", { name: "Show fewer N5 stories" }).click();
  await expect(books).toHaveCount(shelves * 3);
  for (const level of ["N5", "N3", "N2", "N1", "N4"]) {
    await levels.getByRole("button", { name: level }).click();
    await expect(books).toHaveCount(stories.filter((story) => story.level === level).length);
    await expect(books.filter({ hasNotText: `${level}, ` })).toHaveCount(0);
  }
  await books.first().getByRole("link").click();
  await page.getByRole("link", { name: "All stories" }).click();
  await expect(levels.getByRole("button", { name: "N4" })).toHaveAttribute("aria-pressed", "true");
  await levels.getByRole("button", { name: "All levels" }).click();
  await expect(books).toHaveCount(shelves * 3);
});

for (const { id, song } of stories) {
  // Stories with a song have up to 650 words, so there it is every tenth. stories.test.ts looks at the reading and meaning of each one.
  test(`${song ? "every tenth word" : "every word"} in ${id} can be read, understood and added to reviews`, async ({ page }) => {
    test.slow(); // up to 80 taps, and a save for each new word
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/stories/${id}`);
    const words = page.locator("[data-story-word]");
    const count = await words.count();
    expect(count).toBeGreaterThan(5);
    const card = page.getByRole("region", { name: "Word" });
    for (let i = 0; i < count; i += song ? 10 : 1) {
      // At the top, so the card of the word before, which is over the foot of a phone, is not in the way.
      await words.nth(i).evaluate((el) => el.scrollIntoView({ block: "start" }));
      await words.nth(i).click();
      await expect(card.getByTestId("word-reading")).toHaveText(/[ぁ-んァ-ヶー]+, [a-z' ]+/);
      await expect(card.getByTestId("word-meaning")).not.toBeEmpty();
      const saved = card.getByText("In your reviews");
      const add = card.getByRole("button", { name: "Add to my reviews" });
      await expect(saved.or(add)).toBeVisible();
      if (await add.isVisible()) await add.click();
      await expect(saved).toBeVisible();
    }
  });
}

test("the word card never hides the word that was tapped", async ({ page }) => {
  await page.goto("/stories/story_tama_me");
  const word = page.getByRole("button", { name: "さかな, new word" });
  // Just above the navigation, where the card opens on a phone.
  await word.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().bottom - innerHeight + 100));
  await word.click();
  const card = page.getByRole("region", { name: "Word" });
  await expect(card).toContainText("fish");
  const [w, c] = [(await word.boundingBox())!, (await card.boundingBox())!];
  expect(w.y + w.height <= c.y || w.x + w.width <= c.x).toBe(true);
});

test("a line plays slowly, then waits for the learner to repeat it", async ({ page }) => {
  await page.goto("/stories/story_morning_routine");
  await page.getByRole("button", { name: "Repeat after me" }).click();
  await expect(page.getByText("Your turn. Say it out loud.")).toBeVisible();
  await page.getByRole("button", { name: "Next line" }).click();
  await expect(page.getByRole("button", { name: "Finish" })).toBeVisible();
  await page.getByRole("button", { name: "Finish" }).click();
  await expect(page.getByText("Your turn. Say it out loud.")).toBeHidden();
});

test("the whole story can be listened to, one line after another", async ({ page }) => {
  // iPhones only let a player that a tap started carry on by itself, so one player does the whole story.
  await page.addInitScript(() => {
    const Real = window.Audio;
    const made = { players: 0 };
    Object.assign(window, { made });
    window.Audio = class extends Real {
      constructor(src?: string) {
        super(src);
        made.players++;
      }
    };
  });
  await page.goto("/stories/story_morning_routine");
  const heard: string[] = [];
  page.on("request", (request) => { if (/\/voices\/|\/api\/tts/.test(request.url())) heard.push(request.url()); });
  const lines = await page.getByRole("button", { name: /^Play line/ }).count();
  await playStory(page).click();
  await expect.poll(() => new Set(heard).size, { timeout: 30_000 }).toBe(lines);
  await expect(playStory(page)).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { made: { players: number } }).made.players)).toBe(1);
  // Listening does not give the English away.
  await expect(page.getByRole("button", { name: /^Show English for line/ })).toHaveCount(lines - 1);
});

/** Notes when each recording starts and ends, and how loud its player is. */
const listening = (page: Page) =>
  page.addInitScript(() => {
    const heard: { what: "start" | "end"; src: string; at: number; volume: number }[] = [];
    Object.assign(window, { heard });
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      const src = this.src;
      heard.push({ what: "start", src, at: performance.now(), volume: this.volume });
      this.addEventListener("ended", () => heard.push({ what: "end", src, at: performance.now(), volume: this.volume }), { once: true });
      return play.call(this);
    };
  });
const heardSoFar = (page: Page) => page.evaluate(() => (window as unknown as { heard: { what: "start" | "end"; src: string; at: number; volume: number }[] }).heard);

// Aliff: "i dont continue to next sentence, it must be like human is reading the stories, always take a breath".
test("a tap on a line reads on from there, with a breath between the lines", async ({ page }) => {
  await listening(page);
  // Five lines, so this reads the third, the fourth and the fifth.
  await page.goto("/stories/story_tama_me");
  await tapLine(page, 3);
  await expect(pause(page)).toBeVisible();
  await expect(playStory(page)).toBeVisible({ timeout: 20_000 });
  const heard = await heardSoFar(page);
  expect(heard.filter((sound) => sound.what === "start")).toHaveLength(3);
  for (const i of [2, 4]) expect(heard[i].at - heard[i - 1].at).toBeGreaterThanOrEqual(600);
});

test("stopping between two lines stops the reading", async ({ page }) => {
  await listening(page);
  await page.goto("/stories/story_tama_me");
  await playStory(page).click();
  await expect.poll(async () => (await heardSoFar(page)).some((sound) => sound.what === "end")).toBe(true);
  await pause(page).click();
  await page.waitForTimeout(2500);
  expect((await heardSoFar(page)).filter((sound) => sound.what === "start")).toHaveLength(1);
  // Play carries on from the line it stopped at, not from the top.
  await playStory(page).click();
  await expect.poll(async () => (await heardSoFar(page)).filter((sound) => sound.what === "start").length).toBeGreaterThan(1);
});

// Aliff: "also i want the volume customizable".
test("the learner turns the voice down, and it stays that way", async ({ page }) => {
  await listening(page);
  await page.goto("/stories/story_morning_routine");
  await page.getByRole("button", { name: "Volume" }).click();
  // A story without a song has only a voice to turn.
  await expect(page.getByRole("slider")).toHaveCount(1);
  await page.getByRole("slider", { name: "Voice volume" }).fill("40");
  await playStory(page).click();
  await expect.poll(async () => (await heardSoFar(page))[0]?.volume).toBe(0.4);
  expect(await axeFailures(page)).toEqual([]);
  await page.reload();
  await page.getByRole("button", { name: "Volume" }).click();
  await expect(page.getByRole("slider", { name: "Voice volume" })).toHaveValue("40");
});

test("on a phone the line being read stays above the player", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.addInitScript(() => {
    const scroll = Element.prototype.scrollIntoView;
    const under: number[] = [];
    Object.assign(window, { under });
    Element.prototype.scrollIntoView = function (how) {
      scroll.call(this, how);
      const player = document.querySelector('[aria-label="Player"]')!.getBoundingClientRect().top;
      if (this.tagName === "LI") under.push(Math.round(this.getBoundingClientRect().bottom - player));
    };
  });
  await page.goto("/stories/story_morning_routine");
  const lines = await page.getByRole("button", { name: /^Play line/ }).count();
  await playStory(page).click();
  const under = () => page.evaluate(() => (window as unknown as { under: number[] }).under);
  await expect.poll(async () => (await under()).length, { timeout: 30_000 }).toBe(lines);
  expect((await under()).filter((by) => by > 0)).toEqual([]);
});

// Aliff: "its better the romaji or meaning stay under the hira or word".
test("romaji or the meaning stays under each word, and the choice is kept", async ({ page }) => {
  await page.goto("/stories/story_tama_me");
  const gloss = page.locator("main ol [data-gloss]");
  const words = page.locator("main ol [data-story-word]");
  await expect(gloss).toHaveCount(await words.count());
  await expect(gloss.first()).toHaveText(/^[a-z' -]+$/);
  const [word, under] = [(await words.first().boundingBox())!, (await gloss.first().boundingBox())!];
  expect(under.y).toBeGreaterThanOrEqual(word.y + word.height - 2);
  const choice = page.getByRole("group", { name: "Under each word" });
  await choice.getByRole("button", { name: "Meaning" }).click();
  await expect(page.locator("main ol [data-gloss]").filter({ hasText: "fish" })).not.toHaveCount(0);
  expect(await axeFailures(page)).toEqual([]);
  await page.reload();
  await expect(choice.getByRole("button", { name: "Meaning" })).toHaveAttribute("aria-pressed", "true");
  await choice.getByRole("button", { name: "Off" }).click();
  await expect(gloss).toHaveCount(0);
});

test("a line can be played with the keyboard", async ({ page }) => {
  await page.goto("/stories/story_tama_me");
  await page.getByRole("button", { name: "Play line 2" }).focus();
  await page.keyboard.press("Enter");
  await expect(pause(page)).toBeVisible();
});

test("a voice that cannot play says so and leaves the story readable", async ({ page }) => {
  await page.unroute(SOUNDS);
  await page.route(SOUNDS, (route) => route.fulfill({ status: 502, body: "{}" }));
  await page.goto("/stories/story_tama_me");
  await playStory(page).click();
  await expect(page.getByText(/could not play the sound/i)).toBeVisible();
  await expect(playStory(page)).toBeVisible();
});

test("a kanji the learner knows loses its small kana", async ({ page }) => {
  const known = await page.request.post("/api/kanji", { data: { kanjiId: "七", level: "N5", status: "mastered" } });
  expect(known.ok()).toBe(true);
  await page.goto("/stories/story_tama_me");
  await expect(page.getByRole("button", { name: "七時, new word" }).locator("rt")).toHaveText(["じ"]);
});

test("a failed save says so and can be tried again", async ({ page }) => {
  await page.route("**/api/reviews", (route) => route.fulfill({ status: 500, body: "{}" }));
  await page.goto("/stories/story_tama_me");
  await page.getByRole("button", { name: "ねこ, new word" }).click();
  await page.getByRole("button", { name: "Add to my reviews" }).click();
  await expect(page.getByText(/was not saved/i)).toBeVisible();
  await page.unroute("**/api/reviews");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("In your reviews")).toBeVisible();
});

test("answers are checked against the story", async ({ page }) => {
  await page.goto("/stories/story_tama_me");
  await page.getByRole("radio", { name: "7:00" }).check();
  await page.getByRole("radio", { name: "Bread" }).check();
  // The score is saved behind the page, and the list only knows it once that has arrived.
  const saved = page.waitForResponse("**/api/sessions");
  await page.getByRole("button", { name: "Check answers" }).click();
  await saved;
  await expect(page.getByText("1 of 2 correct")).toBeVisible();
  await expect(page.getByText(/Line 4 says/)).toBeVisible();

  await expect(page.getByRole("link", { name: "Next story: My House" })).toBeVisible();
  // The list remembers it. A finished story gives up its place on a shut shelf.
  await page.goto("/stories");
  await page.getByRole("button", { name: /^Show all \d+ N5 stories$/ }).click();
  const book = page.getByRole("link", { name: /Tama and Me/ });
  await expect(book).toContainText("Finished, 1 of 2 right");
  await expect(page.getByText(/^1 of \d+ finished$/)).toBeVisible();
});

test("a score that does not save is said, and can be saved again", async ({ page }) => {
  await page.route("**/api/sessions", (route) => route.abort());
  await page.goto("/stories/story_tama_me");
  await page.getByRole("radio", { name: "7:00" }).check();
  await page.getByRole("radio", { name: "Bread" }).check();
  await page.getByRole("button", { name: "Check answers" }).click();
  await expect(page.getByText("Your score did not save.")).toBeVisible();

  await page.unroute("**/api/sessions");
  const saved = page.waitForResponse("**/api/sessions");
  await page.getByRole("button", { name: "Save again" }).click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByText("Your score did not save.")).toHaveCount(0);
  await page.goto("/stories");
  await page.getByRole("button", { name: /^Show all \d+ N5 stories$/ }).click();
  await expect(page.getByRole("link", { name: /Tama and Me/ })).toContainText("Finished, 1 of 2 right");
});

test("the old reading page leads to stories, and unknown stories are not found", async ({ page }) => {
  await page.goto("/practice/reading");
  await expect(page).toHaveURL(/\/stories$/);
  expect((await page.goto("/stories/nope"))?.status()).toBe(404);
});

test("nothing scrolls sideways, even on a narrow phone", async ({ page }) => {
  test.setTimeout(240_000);
  const { width, height } = page.viewportSize()!;
  for (const wide of width < 768 ? [360, width] : [width]) {
    await page.setViewportSize({ width: wide, height });
    for (const path of ["/stories", ...stories.map(({ id }) => `/stories/${id}`)]) {
      await page.goto(path);
      // Not innerWidth: a phone zooms out to fit a page that is too wide, and innerWidth grows with it.
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${path} at ${wide}`).toBeLessThanOrEqual(wide);
    }
  }
});
