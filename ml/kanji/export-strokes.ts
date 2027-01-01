// Writes the app's own kanji strokes to ml/kanji/strokes.json, for train.py to learn from.
// Run: npx tsx ml/kanji/export-strokes.ts
import { readFileSync, writeFileSync } from "node:fs";
import { pathToPoints, resample } from "../../lib/strokes/geometry";

const POINTS = 16;
const round = (value: number) => Math.round(value * 10) / 10;

const labels: string[] = [];
const levels: string[] = [];
const strokes: number[][][][] = [];
for (const level of ["n5", "n4", "n3", "n2", "n1"]) {
  const file = new URL(`../../lib/data/kanji-strokes/${level}.json`, import.meta.url);
  for (const [kanji, paths] of Object.entries<string[]>(JSON.parse(readFileSync(file, "utf8")))) {
    labels.push(kanji);
    levels.push(level);
    // Five strokes start with "m", which means the same as "M" there.
    strokes.push(paths.map((d) => resample(pathToPoints(d.replace(/^m/, "M")), POINTS).map(([x, y]) => [round(x), round(y)])));
  }
}
writeFileSync(new URL("./strokes.json", import.meta.url), JSON.stringify({ labels, levels, strokes }));
console.log(`${labels.length} kanji, up to ${Math.max(...strokes.map((s) => s.length))} strokes each`);
