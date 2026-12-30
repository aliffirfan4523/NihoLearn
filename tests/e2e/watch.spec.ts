import { PrismaClient, type Prisma } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";

const prisma = new PrismaClient({
  datasources: { db: { url: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho" } },
});

const word = (parts: unknown[], meaning: string, vocab: [string, string]) => ({ parts, meaning, kind: "word", vocab: { word: vocab[0], reading: vocab[1] } });
const ID = "testvideo01";
// Our own lines: no maker's subtitles belong in this repository.
const lines = [
  {
    start: 1, end: 5, english: "I eat rice.",
    tokens: [word([{ kanji: "朝", kana: "あさ", meaning: "morning" }], "morning", ["朝", "あさ"]), "、", word(["ごはん"], "cooked rice", ["ごはん", "ごはん"]), "。"],
  },
  { start: 6, end: 9, english: "Testing words.", tokens: [word(["ぺけぽん"], "a made-up word for this test", ["ぺけぽん", "ぺけぽん"]), "。"] },
];

// A stand-in for YouTube's player, so tests never reach YouTube. `window.fakeVideo` moves its clock.
const PLAYER = `
window.YT = { Player: function (element, options) {
  const state = window.fakeVideo = { time: 0, playing: false };
  const frame = document.createElement("iframe");
  element.replaceWith(frame);
  this.getCurrentTime = () => state.time;
  this.seekTo = (t) => { state.time = t; };
  this.playVideo = () => { state.playing = true; };
  this.pauseVideo = () => { state.playing = false; };
  this.destroy = () => frame.remove();
  setTimeout(() => options.events.onReady(), 0);
} };
window.onYouTubeIframeAPIReady();
`;

declare global {
  interface Window { fakeVideo: { time: number; playing: boolean } }
}

test.beforeAll(async () => {
  await prisma.video.upsert({
    where: { id: ID },
    create: { id: ID, level: "N5", title: "テストの ビデオ", maker: "NihoLearn tests", seconds: 10, lines: lines as Prisma.InputJsonValue },
    update: { lines: lines as Prisma.InputJsonValue },
  });
});

test.beforeEach(async ({ page }) => {
  await signUp(page.request);
  await page.route("https://www.youtube.com/iframe_api", (route) => route.fulfill({ contentType: "text/javascript", body: PLAYER }));
  await page.route(/ytimg\.com/, (route) => route.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg"/>' }));
});

test("a learner watches a video, follows the line, saves words and finds them in reviews", async ({ page }) => {
  await page.goto("/stories");
  await page.getByRole("navigation", { name: "Read, listen or watch" }).getByRole("link", { name: "Watch" }).click();
  await page.getByRole("group", { name: "JLPT level" }).getByRole("button", { name: "N5" }).click();
  await page.getByRole("link", { name: /テストの ビデオ/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("テストの ビデオ");

  const now = page.getByRole("region", { name: "Line being said" });
  await expect(now).toContainText("Play the video");
  await page.getByRole("button", { name: "Play from line 2, 0:06" }).click();
  await expect(now).toContainText("Testing words.");
  expect(await page.evaluate(() => window.fakeVideo)).toEqual({ time: 6, playing: true });
  await page.evaluate(() => { window.fakeVideo.time = 2; });
  await expect(now).toContainText("I eat rice.");

  const card = page.getByRole("region", { name: "Word" });
  await now.getByRole("button", { name: "朝, new word" }).click();
  await expect(card).toContainText("あさ, asa");
  await expect(card).toContainText("morning");
  expect(await page.evaluate(() => window.fakeVideo.playing)).toBe(false);
  await card.getByRole("button", { name: "Add to my reviews" }).click();
  await expect(card.getByText("In your reviews")).toBeVisible();

  // A word the word list lacks is kept with the video it came from.
  await page.getByRole("button", { name: "ぺけぽん, new word" }).first().click();
  await card.getByRole("button", { name: "Add to my reviews" }).click();
  await expect(card.getByText("In your reviews")).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "ぺけぽん", exact: true }).first().click();
  await expect(card.getByText("In your reviews")).toBeVisible();

  await page.getByRole("button", { name: "Hide English" }).click();
  await expect(page.getByText("Testing words.")).toHaveCount(0);
});

test("the Watch pages fit the screen and pass the accessibility check", async ({ page }) => {
  for (const path of ["/stories/watch", `/stories/watch/${ID}`]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
    expect(await axeFailures(page)).toEqual([]);
  }
  expect((await page.goto("/stories/watch/nothing"))?.status()).toBe(404);
});
