/**
 * Writes lib/data/kanji-strokes/<level>.json from KanjiVG.
 *
 *   node scripts/import-kanji-strokes.mjs <folder with KanjiVG .svg files> <list>
 *
 * The list has one "N5|日" line per kanji. The folder is the "kanji" folder of
 * https://github.com/KanjiVG/kanjivg, or of the kanjivg-js npm package.
 *
 * KanjiVG is (c) Ulrich Apel, CC BY-SA 3.0. Keep the credit on /sources, and
 * share changes to these files under the same licence.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [folder, list] = process.argv.slice(2);
const levels = {};
for (const line of readFileSync(list, "utf8").trim().split("\n")) {
  const [level, kanji] = line.split("|");
  const file = `${kanji.codePointAt(0).toString(16).padStart(5, "0")}.svg`;
  let svg;
  try {
    svg = readFileSync(join(folder, file), "utf8");
  } catch {
    console.warn(`No strokes for ${kanji} (${file})`);
    continue;
  }
  const strokes = [...svg.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((match) => match[1]);
  (levels[level.toLowerCase()] ??= {})[kanji] = strokes;
}

mkdirSync("lib/data/kanji-strokes", { recursive: true });
for (const [level, kanji] of Object.entries(levels)) {
  const rows = Object.entries(kanji).map(([character, strokes]) => `${JSON.stringify(character)}:${JSON.stringify(strokes)}`);
  writeFileSync(`lib/data/kanji-strokes/${level}.json`, `{\n${rows.join(",\n")}\n}\n`);
  console.log(level, rows.length);
}
