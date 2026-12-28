// The readings come from KANJIDIC (lib/data/kanji-onkun.json). Readings guessed from
// dictionary words that are a single kanji gave 七 the mahjong word チー and 一 いっち.
import fs from "fs";

const read = (file) => JSON.parse(fs.readFileSync(new URL(`../lib/data/${file}`, import.meta.url), "utf8"));
const onkun = read("kanji-onkun.json");

/** Meanings the dictionary words got wrong. */
const MEANINGS = { 故: "reason; on purpose; the late", 以: "by means of; because of", 瓶: "bottle; jar" };

export function kanjiFields(character, meaning) {
  const [on, kun] = onkun[character] ?? [[], []];
  return { meaning: MEANINGS[character] ?? meaning, onyomi: JSON.stringify(on), kunyomi: JSON.stringify(kun) };
}
