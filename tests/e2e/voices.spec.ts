import { expect, test, type Page } from "@playwright/test";
import { cleanJapaneseText } from "@/lib/audio";
import { lineAudioText } from "@/lib/stories/model";
import { stories } from "@/lib/stories/stories";
import { TOWNSFOLK } from "@/lib/street/townsfolk";
import { recordingOf, storyRecordingOf } from "@/lib/voices/recording";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { openSettings } from "../support/settings";

/** Waits for a recording, and checks that it is there and is sound. */
async function hears(page: Page, file: string, act: () => Promise<unknown>) {
  const answer = page.waitForResponse((response) => new URL(response.url()).pathname === file);
  await act();
  expect([200, 206]).toContain((await answer).status());
  expect((await answer).headers()["content-type"]).toContain("audio/mpeg");
}

test("a learner picks a voice, hears it at once and keeps it", async ({ page }) => {
  await signUp(page.request);
  await openSettings(page, "Sound");
  const voices = page.getByRole("group", { name: "Voice" });
  await expect(voices.getByRole("button", { name: "Calm woman" })).toHaveAttribute("aria-pressed", "true");
  await hears(page, recordingOf("sourin", "はじめまして。"), () => voices.getByRole("button", { name: "Older man" }).click());
  expect(await axeFailures(page)).toEqual([]);
  expect(await page.evaluate((width) => document.documentElement.scrollWidth - width, page.viewportSize()!.width)).toBeLessThanOrEqual(0);

  await page.goto(`/kana/${encodeURIComponent("は")}`);
  await hears(page, recordingOf("sourin", "は"), () => page.getByRole("button", { name: "Play は", exact: true }).click());
});

test("a story is read by its narrator, whatever voice is picked", async ({ page }) => {
  await signUp(page.request);
  await openSettings(page, "Sound");
  await page.getByRole("group", { name: "Voice" }).getByRole("button", { name: "Older man" }).click();
  const [story] = stories;
  const first = storyRecordingOf(cleanJapaneseText(lineAudioText(story.lines[0])));
  await page.goto(`/stories/${story.id}`);
  await hears(page, first, () => page.getByRole("button", { name: "Play line 1", exact: true }).click());
});

test("people in the town speak in their own voice", async ({ page }) => {
  await signUp(page.request);
  await page.addInitScript(() => localStorage.setItem("niholearn-street-tutorial", "done"));
  await page.goto("/street?place=police");
  const note = page.locator("[data-note]");
  await expect(note).toBeInViewport();
  await page.keyboard.down("ArrowRight");
  await expect(note).toContainText("police officer");
  await page.keyboard.up("ArrowRight");
  await hears(page, recordingOf("officer", TOWNSFOLK.officer.polite[0].text.japanese), () => page.keyboard.press("Enter"));
});

test("recordings play without an account", async ({ request }) => {
  const answer = await request.get(recordingOf("sora", "はじめまして。"), { maxRedirects: 0 });
  expect(answer.status()).toBe(200);
  expect(answer.headers()["cache-control"]).toContain("max-age=2592000");
});
