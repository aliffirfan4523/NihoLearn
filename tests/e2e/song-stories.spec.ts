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

test("the song keeps far back while lines are read, and comes back after a while", async ({ page }) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => {
    const create = AudioContext.prototype.createGain;
    AudioContext.prototype.createGain = function () {
      const node = create.call(this);
      Object.assign(window, { volume: node.gain });
      return node;
    };
  });
  await page.goto(`/stories/${story.id}`);
  const loudness = () => page.evaluate(() => (window as unknown as { volume: AudioParam }).volume.value);
  const song = page.getByRole("region", { name: "Song" });
  // The browser may want a tap first.
  await page.getByRole("heading", { level: 1 }).click();
  await expect(song.getByRole("button", { name: "Pause" })).toBeVisible();
  await expect.poll(loudness).toBeGreaterThan(0.4);
  await page.getByRole("button", { name: "Play line 1", exact: true }).click();
  await expect.poll(loudness).toBeLessThan(0.1);
  await expect(page.getByRole("button", { name: "Play line 1", exact: true })).toBeVisible({ timeout: 10_000 });
  // It does not swell up again between one line and the next.
  await page.waitForTimeout(4000);
  expect(await loudness()).toBeLessThan(0.1);
  await expect.poll(loudness, { timeout: 30_000 }).toBeGreaterThan(0.4);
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
