import { existsSync, statSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { lineAt, performanceOf } from "@/lib/stories/performances";
import { storiesWithSong, stories } from "@/lib/stories/stories";

describe("performances", () => {
  test.each(storiesWithSong)("$titleEnglish has a voice, with a time for every line inside its song", (story) => {
    const performance = performanceOf(story.id)!;
    expect(existsSync(`public${performance.voice}`)).toBe(true);
    // A mono recording at 64 kbps: 8,000 bytes a second, as long as the song or nearly.
    expect(statSync(`public${performance.voice}`).size / 8000).toBeCloseTo(story.song!.seconds, -1);
    expect(performance.lines).toHaveLength(story.lines.length);
    let last = 0;
    for (const [start, end] of performance.lines) {
      expect(start).toBeGreaterThanOrEqual(last);
      expect(end).toBeGreaterThan(start);
      last = end;
    }
    expect(last).toBeLessThan(story.song!.seconds);
    expect(performance.songLevel).toBeGreaterThan(0.01);
    expect(performance.songLevel).toBeLessThan(0.5);
  });

  test("a story without a song has none", () => {
    expect(performanceOf(stories.find((story) => !story.song)!.id)).toBeNull();
  });

  test("the line on screen is the last one that has begun", () => {
    const lines: [number, number][] = [[2, 4], [9, 12], [15, 18]];
    expect(lineAt(lines, 0)).toBe(0);
    expect(lineAt(lines, 5)).toBe(0);
    // A moment early, so that the screen is ready when the voice comes in.
    expect(lineAt(lines, 8.8)).toBe(1);
    expect(lineAt(lines, 100)).toBe(2);
  });
});
