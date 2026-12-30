import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cleanJapaneseText } from "@/lib/audio";
import type { LookId } from "@/lib/street/people-art";
import { lineAudioText } from "@/lib/stories/model";
import { stories } from "@/lib/stories/stories";
import { linesOf } from "@/scripts/voices/street-lines";
import people from "@/scripts/voices/people.json";
import { NARRATORS, type NarratorId } from "./cast";
import { findRecording, storyRecordingOf, WORDS_APART } from "./recording";

const missing = (who: LookId | NarratorId, lines: string[]) => lines.filter((line) => {
  const file = findRecording(who, cleanJapaneseText(line));
  return !file || !existsSync(`public${file}`);
});

describe("recordings", () => {
  // A line that was changed or added needs a recording: see scripts/voices/act.py.
  it.each(Object.keys(people) as LookId[])("has every line of %s", (who) => {
    expect(missing(who, linesOf(who))).toEqual([]);
  });

  it.each(Object.keys(NARRATORS) as NarratorId[])("has letters, words and sentences by %s", (who) => {
    expect(missing(who, ["は", "を", "きゃ", "ありがとう", "はじめまして。", "はし", ...WORDS_APART])).toEqual([]);
  });

  // A story line that was changed or added needs a recording: see scripts/voices/story.py.
  it("has every line of every story by the story narrator", () => {
    const lines = stories.flatMap((story) => story.lines.map((line) => cleanJapaneseText(lineAudioText(line))));
    expect(lines.filter((line) => !existsSync(`public${storyRecordingOf(line)}`))).toEqual([]);
  });

  it("knows what nobody has recorded", () => {
    expect(findRecording("sora", "この文は録音していません")).toBeNull();
  });
});
