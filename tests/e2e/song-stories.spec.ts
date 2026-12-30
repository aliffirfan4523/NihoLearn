import { expect, test, type Page } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { chaptersOf, clock } from "../../lib/stories/model";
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
  await page.route(/\/api\/tts|\/voices\//, (route) => route.fulfill({ contentType: "audio/wav", body: silence(3) }));
});

const musicOff = (page: Page) => page.addInitScript(() => localStorage.setItem("niholearn-storage", JSON.stringify({ state: { music: false }, version: 1 })));
const songsAsked = (page: Page) => {
  const asked: string[] = [];
  page.on("request", (request) => /\/music\/[^/]+\.mp3$/.test(request.url()) && asked.push(new URL(request.url()).pathname));
  return asked;
};

const story = getStory("story_long_way_home")!;
const chapters = chaptersOf(story);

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
  await expect(page.getByRole("region", { name: "Song" })).toBeVisible();
});

test("the song starts with the story, goes to the part that is asked for, and stops", async ({ page }) => {
  const asked = songsAsked(page);
  await page.goto("/stories/songs");
  await page.getByRole("link", { name: new RegExp(story.titleEnglish) }).click();
  const song = page.getByRole("region", { name: "Song" });
  await expect(song.getByRole("button", { name: "Pause" })).toBeVisible();
  expect(new Set(asked)).toEqual(new Set([`/music/${story.song!.file}.mp3`]));
  await expect(song).toContainText(chapters[0].title!);

  const { title, at, index } = chapters[2];
  const part = page.getByRole("region", { name: title });
  await part.getByRole("button", { name: `${clock(at)}, play the song from “${title}”` }).click();
  await expect(song).toContainText(`Part ${index + 1} of ${chapters.length}`);
  await expect(part.getByText("The song is here.")).toBeAttached();

  await part.getByRole("button", { name: "Pause the song" }).click();
  await expect(song.getByRole("button", { name: "Carry on" })).toBeVisible();
  // A tap somewhere else does not start it again.
  await part.getByRole("heading", { name: title }).click();
  await expect(song.getByRole("button", { name: "Carry on" })).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);
});

test("with music off, the song waits to be asked", async ({ page }) => {
  await musicOff(page);
  const asked = songsAsked(page);
  await page.goto(`/stories/${story.id}`);
  const song = page.getByRole("region", { name: "Song" });
  await page.getByRole("heading", { level: 1 }).click();
  await expect(song).toContainText("This story has a song");
  expect(asked).toEqual([]);
  await song.getByRole("button", { name: "Play the song" }).click();
  await expect(song.getByRole("button", { name: "Pause" })).toBeVisible();
  // One tap is one tap: it is still playing a moment later.
  await expect(song).toContainText("0:01 /");
  await expect(song.getByRole("button", { name: "Pause" })).toBeVisible();
});

/** Keeps hold of the player of the story's song. */
const songPlayer = (page: Page) =>
  page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes("/music/")) Object.assign(window, { theSong: this });
      return play.call(this);
    };
  });
/** How it is doing now. */
const theSong = (page: Page) =>
  page.evaluate(() => {
    const { volume, currentTime, paused } = (window as unknown as { theSong: HTMLAudioElement }).theSong;
    return { volume, currentTime, paused };
  });

test("the song keeps far back while lines are read, and comes back after a while", async ({ page }) => {
  test.setTimeout(90_000);
  await songPlayer(page);
  await page.goto(`/stories/${story.id}`);
  const loudness = async () => (await theSong(page)).volume;
  const song = page.getByRole("region", { name: "Song" });
  // The browser may want a tap first.
  await page.getByRole("heading", { level: 1 }).click();
  await expect(song.getByRole("button", { name: "Pause" })).toBeVisible();
  await expect.poll(loudness).toBeGreaterThan(0.4);
  await page.getByRole("button", { name: "Play line 1", exact: true }).click();
  await expect.poll(loudness).toBeLessThan(0.1);
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  // It does not swell up again between one line and the next.
  await page.waitForTimeout(4000);
  expect(await loudness()).toBeLessThan(0.1);
  await expect.poll(loudness, { timeout: 30_000 }).toBeGreaterThan(0.4);
});

// Aliff: "i want the song playable when minimize or change tab".
test("the song plays on behind another tab, under its own name on the lock screen", async ({ page }) => {
  await songPlayer(page);
  await page.goto(`/stories/${story.id}`);
  await page.getByRole("heading", { level: 1 }).click();
  await expect(page.getByRole("region", { name: "Song" }).getByRole("button", { name: "Pause" })).toBeVisible();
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

test("the song's own volume can be set, also from the heading of a part", async ({ page }) => {
  await songPlayer(page);
  await page.goto(`/stories/${story.id}`);
  await page.getByRole("heading", { level: 1 }).click();
  const loudness = async () => (await theSong(page)).volume;
  await expect.poll(loudness).toBeGreaterThan(0.6);
  const part = page.getByRole("region", { name: chapters[1].title });
  await part.getByRole("button", { name: "Volume" }).click();
  await part.getByRole("slider", { name: "Song volume" }).fill("20");
  await expect.poll(loudness).toBeCloseTo(0.2, 2);
  await expect(part.getByRole("slider", { name: "Voice volume" })).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);
  await part.getByRole("button", { name: "Volume" }).click();
  await expect(part.getByRole("slider")).toHaveCount(0);
});

test("a song that does not load says so and leaves the story readable", async ({ page }) => {
  await musicOff(page);
  await page.route("**/music/*.mp3", (route) => route.abort());
  await page.goto(`/stories/${story.id}`);
  const song = page.getByRole("region", { name: "Song" });
  await song.getByRole("button", { name: "Play the song" }).click();
  await expect(song.getByText("The song did not load. You can still read the story.")).toBeVisible();
  await page.unroute("**/music/*.mp3");
  await song.getByRole("button", { name: "Try again" }).click();
  await expect(song.getByRole("button", { name: "Pause" })).toBeVisible();
});

test("leaving the story ends its song", async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    const heard = new Set<HTMLMediaElement>();
    Object.assign(window, { heard });
    HTMLMediaElement.prototype.play = function () {
      heard.add(this);
      return play.call(this);
    };
  });
  await page.goto(`/stories/${story.id}`);
  await page.getByRole("heading", { level: 1 }).click();
  await expect(page.getByRole("region", { name: "Song" }).getByRole("button", { name: "Pause" })).toBeVisible();
  await page.getByRole("link", { name: "All stories" }).click();
  await expect(page).toHaveURL(/\/stories$/);
  await expect.poll(() => page.evaluate(() => [...(window as unknown as { heard: Set<HTMLMediaElement> }).heard].every((sound) => sound.paused))).toBe(true);
});

test("on a small phone the word card leaves the tapped word in sight, below the heading of its part", async ({ page, isMobile }) => {
  test.skip(!isMobile, "The card floats over the story only on phones");
  await page.setViewportSize({ width: 320, height: 568 });
  await musicOff(page);
  await page.goto("/stories/story_senko_hanabi");
  // Four kanji and a note, which makes about the tallest card there is. The title has the word too, so look in a part.
  const sparklers = { name: /^線香花火/ };
  const part = page.locator("section[aria-labelledby]").filter({ has: page.getByRole("button", sparklers) }).first();
  const word = part.getByRole("button", sparklers).first();
  await word.click();
  const card = page.getByRole("region", { name: "Word" });
  await expect(card).toContainText("sparkler");
  const bar = part.locator("h2").locator("..");
  await expect
    .poll(async () => {
      const [w, c, b] = [await word.boundingBox(), await card.boundingBox(), await bar.boundingBox()];
      return w!.y + w!.height <= c!.y && w!.y >= b!.y + b!.height;
    })
    .toBe(true);
  // The strokes are reached by scrolling inside the card.
  await card.getByRole("button", { name: "Strokes of 線" }).click();
  await expect(card.getByRole("img", { name: "線, drawn stroke by stroke" })).toBeInViewport();
});
