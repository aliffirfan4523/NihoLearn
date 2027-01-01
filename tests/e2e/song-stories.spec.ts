import { expect, test, type Locator, type Page } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { chaptersOf } from "../../lib/stories/model";
import { performanceOf } from "../../lib/stories/performances";
import { getStory, storiesWithSong } from "../../lib/stories/stories";

// Three seconds of silence for a voice, so there is time to hear the song turn down.
const silence = (seconds: number) => {
  const head = Buffer.alloc(44);
  const size = 8000 * seconds;
  head.write("RIFF", 0);
  head.writeUInt32LE(36 + size, 4);
  head.write("WAVEfmt ", 8);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(1, 22);
  head.writeUInt32LE(8000, 24);
  head.writeUInt32LE(8000, 28);
  head.writeUInt16LE(1, 32);
  head.writeUInt16LE(8, 34);
  head.write("data", 36);
  head.writeUInt32LE(size, 40);
  return Buffer.concat([head, Buffer.alloc(size, 128)]);
};

test.beforeEach(async ({ page }) => {
  await signUp(page.request);
  // The song stories' own recordings are played for real: they are what is being tested.
  await page.route(/\/api\/tts|\/voices\/(?!performance\/)/, (route) => route.fulfill({ contentType: "audio/wav", body: silence(3) }));
});

const songsAsked = (page: Page) => {
  const asked: string[] = [];
  page.on("request", (request) => /\/music\/[^/]+\.mp3$/.test(request.url()) && asked.push(new URL(request.url()).pathname));
  return asked;
};

const story = getStory("story_long_way_home")!;
const chapters = chaptersOf(story);
const performance = performanceOf(story.id)!;

test("the Learn page leads to the stories with a song", async ({ page }) => {
  await page.goto("/path");
  await page.getByRole("link", { name: /Song stories/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Song stories");
  await expect(page.getByRole("navigation", { name: "Read, listen or watch" }).getByRole("link", { name: "Songs" })).toHaveAttribute("aria-current", "page");
  const books = page.getByRole("main").locator("ul").last().getByRole("listitem");
  await expect(books).toHaveCount(storiesWithSong.length);
  // What a sad story is about is said before it is opened.
  await expect(books.filter({ hasText: "Yuki’s Lullaby" })).toContainText(getStory("story_yukis_lullaby")!.note!);
  expect(await axeFailures(page)).toEqual([]);
  await books.filter({ hasText: story.titleEnglish }).getByRole("link").click();
  await expect(page.getByRole("button", { name: "Play story and song" })).toBeVisible();
});

const play = (page: Page) => page.getByRole("button", { name: "Play story and song" });
const pause = (page: Page) => page.getByRole("button", { name: "Pause", exact: true });
const player = (page: Page) => page.getByRole("region", { name: "Player" });
const tapLine = async (line: Locator) => {
  await line.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await line.click({ position: { x: (await line.boundingBox())!.width - 8, y: 5 } });
};

// Aliff: "if i start voice song didnt start".
test("one key starts the voice and the song, and a tap on a line takes both there", async ({ page }) => {
  await players(page);
  const asked = songsAsked(page);
  await page.goto("/stories/songs");
  await page.getByRole("link", { name: new RegExp(story.titleEnglish) }).click();
  await page.getByRole("heading", { level: 1 }).click();
  // Nothing sounds until it is asked for.
  expect(asked).toEqual([]);
  await play(page).click();
  await expect(pause(page)).toBeVisible();
  await expect.poll(async () => (await theVoice(page)).currentTime).toBeGreaterThan(0.2);
  expect((await theSong(page)).paused).toBe(false);
  expect((await theVoice(page)).src).toContain(performance.voice);
  expect(new Set(asked)).toEqual(new Set([`/music/${story.song!.file}.mp3`]));

  const { title, first, index } = chapters[2];
  const [start] = performance.lines[first];
  await tapLine(page.getByRole("region", { name: title }).locator("li").first());
  await expect(player(page)).toContainText(`Part ${index + 1} of ${chapters.length}`);
  for (const sound of [theVoice, theSong]) await expect.poll(async () => (await sound(page)).currentTime).toBeGreaterThanOrEqual(start - 1);
  expect((await theVoice(page)).currentTime).toBeLessThan(start + 5);
  expect(await axeFailures(page)).toEqual([]);

  await pause(page).click();
  await expect(play(page)).toBeVisible();
  expect((await theSong(page)).paused).toBe(true);
  expect((await theVoice(page)).paused).toBe(true);
});

// Aliff: "i prefer the voice follow the song theme, so every moment match the song".
test("the line on screen follows the voice", async ({ page }) => {
  await players(page);
  await page.goto(`/stories/${story.id}`);
  await play(page).click();
  await expect.poll(async () => (await theVoice(page)).currentTime).toBeGreaterThan(0.2);
  const lines = page.locator("section[aria-labelledby] li");
  await expect(lines.nth(0)).toHaveClass(/bg-pink/);
  await page.evaluate((to) => ((window as unknown as { theVoice: HTMLAudioElement }).theVoice.currentTime = to), performance.lines[3][0]);
  await expect(lines.nth(3)).toHaveClass(/bg-pink/);
  await expect(lines.nth(0)).not.toHaveClass(/bg-pink/);
  await expect(lines.nth(3)).toBeInViewport();
});

test("repeat after me stops the voice after one line while the song plays on", async ({ page }) => {
  await players(page);
  await page.goto(`/stories/${story.id}`);
  await player(page).getByRole("button", { name: "Repeat after me" }).click();
  await expect(page.getByText("Your turn. Say it out loud.")).toBeVisible({ timeout: 20_000 });
  const voice = await theVoice(page);
  expect(voice.paused).toBe(true);
  expect(voice.currentTime).toBeLessThan(performance.lines[1][0]);
  expect((await theSong(page)).paused).toBe(false);
  await page.getByRole("button", { name: "Next line" }).click();
  await expect.poll(async () => (await theVoice(page)).currentTime).toBeGreaterThanOrEqual(performance.lines[1][0] - 1);
});

test("a story read in one take has no voice speed to choose", async ({ page }) => {
  await page.goto(`/stories/${story.id}`);
  await expect(player(page).getByRole("button", { name: "Repeat after me" })).toBeVisible();
  await expect(player(page).getByRole("group", { name: "Voice speed" })).toHaveCount(0);
  await expect(player(page).getByRole("radio", { name: "Slow" })).toHaveCount(0);
});

/** Keeps hold of the players of the story's song and voice. */
const players = (page: Page) =>
  page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes("/music/")) Object.assign(window, { theSong: this });
      if (this.src.includes("/voices/performance/")) Object.assign(window, { theVoice: this });
      return play.call(this);
    };
  });
/** How one of them is doing now. */
const doing = (name: "theSong" | "theVoice") => (page: Page) =>
  page.evaluate((name) => {
    const { volume, currentTime, paused, src } = (window as unknown as Record<string, HTMLAudioElement>)[name];
    return { volume, currentTime, paused, src };
  }, name);
const theSong = doing("theSong");
const theVoice = doing("theVoice");

test("the song keeps under the voice, where it was mixed", async ({ page }) => {
  await players(page);
  await page.goto(`/stories/${story.id}`);
  await play(page).click();
  await expect.poll(async () => (await theSong(page)).volume).toBeCloseTo(performance.songLevel, 2);
  expect((await theVoice(page)).volume).toBe(1);
});

// Aliff: "i want the song playable when minimize or change tab".
test("the song plays on behind another tab, under its own name on the lock screen", async ({ page }) => {
  await players(page);
  await page.goto(`/stories/${story.id}`);
  await play(page).click();
  await expect.poll(async () => (await theSong(page)).currentTime).toBeGreaterThan(0.2);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  const { currentTime: was } = await theSong(page);
  await page.waitForTimeout(2000);
  const { paused, currentTime } = await theSong(page);
  expect(paused).toBe(false);
  expect(currentTime).toBeGreaterThan(was + 1);
  expect(await page.evaluate(() => navigator.mediaSession.metadata?.title)).toBe(story.titleEnglish);
});

test("the song's own volume can be set from the player", async ({ page }) => {
  await players(page);
  await page.goto(`/stories/${story.id}`);
  await play(page).click();
  const loudness = async () => (await theSong(page)).volume;
  await expect.poll(loudness).toBeGreaterThan(0.05);
  await player(page).getByRole("button", { name: "Volume" }).click();
  await player(page).getByRole("slider", { name: "Song volume" }).fill("20");
  await expect.poll(loudness).toBeCloseTo((performance.songLevel * 0.2) / 0.7, 2);
  await player(page).getByRole("slider", { name: "Voice volume" }).fill("40");
  await expect.poll(async () => (await theVoice(page)).volume).toBeCloseTo(0.4, 2);
  expect(await axeFailures(page)).toEqual([]);
  await player(page).getByRole("button", { name: "Volume" }).click();
  await expect(player(page).getByRole("slider")).toHaveCount(0);
});

test("a song that does not load says so, and the story is still read", async ({ page }) => {
  await page.route("**/music/*.mp3", (route) => route.abort());
  await page.goto(`/stories/${story.id}`);
  await play(page).click();
  await expect(page.getByText("The song did not load. You can still read the story.")).toBeVisible();
  await expect(pause(page)).toBeVisible();
  await page.unroute("**/music/*.mp3");
  await players(page);
  await pause(page).click();
  await play(page).click();
  await expect(page.getByText("The song did not load. You can still read the story.")).toHaveCount(0);
});

// Aliff: "put one button beside repeat after me so no need to click 1by1".
test("one key shows the English of every line, and hides it again", async ({ page }) => {
  await page.goto(`/stories/${story.id}`);
  const english = page.locator("section[aria-labelledby] li").getByRole("button", { name: /^Show English for line/ });
  await player(page).getByRole("button", { name: "Show English" }).click();
  await expect(english).toHaveCount(0);
  await expect(page.getByText(story.lines.at(-1)!.english)).toBeVisible();
  await player(page).getByRole("button", { name: "Hide English" }).click();
  await expect(english).toHaveCount(story.lines.length);
  expect(await axeFailures(page)).toEqual([]);
});

test("leaving the story ends its song", async ({ page }) => {
  await page.addInitScript(() => {
    const start = HTMLMediaElement.prototype.play;
    const heard = new Set<HTMLMediaElement>();
    Object.assign(window, { heard });
    HTMLMediaElement.prototype.play = function () {
      heard.add(this);
      return start.call(this);
    };
  });
  await page.goto(`/stories/${story.id}`);
  await play(page).click();
  await expect(pause(page)).toBeVisible();
  await page.getByRole("link", { name: "All songs" }).click();
  await expect(page).toHaveURL(/\/stories\/songs$/);
  await expect.poll(() => page.evaluate(() => [...(window as unknown as { heard: Set<HTMLMediaElement> }).heard].every((sound) => sound.paused))).toBe(true);
});

test("on a small phone the word card leaves the tapped word in sight", async ({ page, isMobile }) => {
  test.skip(!isMobile, "The card floats over the story only on phones");
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/stories/story_senko_hanabi");
  // Four kanji and a note, which makes about the tallest card there is. The title has the word too, so look in a part.
  const sparklers = { name: /^線香花火/ };
  const part = page.locator("section[aria-labelledby]").filter({ has: page.getByRole("button", sparklers) }).first();
  const word = part.getByRole("button", sparklers).first();
  await word.click();
  const card = page.getByRole("region", { name: "Word" });
  await expect(card).toContainText("sparkler");
  await expect
    .poll(async () => {
      const [w, c] = [await word.boundingBox(), await card.boundingBox()];
      return w!.y + w!.height <= c!.y && w!.y >= 0;
    })
    .toBe(true);
  // The strokes are reached by scrolling inside the card.
  await card.getByRole("button", { name: "Strokes of 線" }).click();
  await expect(card.getByRole("img", { name: "線, drawn stroke by stroke" })).toBeInViewport();
});
