// Writes the app's own kana strokes to ml/kana/strokes.json, for train.py to learn from.
// Run: npx tsx ml/kana/export-strokes.ts
import { writeFileSync } from "node:fs";
import { pathToPoints, resample } from "../../lib/strokes/geometry";
import { kanaPaths } from "../../lib/strokes/kana-paths";

const POINTS = 20;
const round = (value: number) => Math.round(value * 100) / 100;

const labels = Object.keys(kanaPaths);
const strokes = labels.map((kana) =>
  kanaPaths[kana].map((d) => resample(pathToPoints(d), POINTS).map(([x, y]) => [round(x), round(y)]))
);
writeFileSync(new URL("./strokes.json", import.meta.url), JSON.stringify({ labels, strokes }));
console.log(`${labels.length} kana, up to ${Math.max(...strokes.map((s) => s.length))} strokes each`);
