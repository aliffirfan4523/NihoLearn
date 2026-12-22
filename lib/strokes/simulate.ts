// Test helper: imitates an ordinary hand so the checker can be measured on
// every kana. The amount of wobble is our own guess, not measured handwriting.
import { centroid, resample, type Point } from "./geometry";

export function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return (state / 0x7fffffff) * 2 - 1;
  };
}

/** Redraws a stroke slightly moved, resized, tilted, wobbly, and cut short or rounded off. */
export function humanStroke(ideal: Point[], random: () => number, level = 1): Point[] {
  const full = resample(ideal, 40);
  const cut = () => Math.round(Math.abs(random()) * 2.5 * level);
  const trimmed = full.slice(cut(), full.length - cut());
  const [cx, cy] = centroid(trimmed);
  const scaleX = 1 + random() * 0.12 * level;
  const scaleY = 1 + random() * 0.12 * level;
  const angle = random() * 0.13 * level;
  const dx = random() * 6 * level;
  const dy = random() * 6 * level;
  let wobbleX = 0;
  let wobbleY = 0;
  const moved = trimmed.map(([x, y]): Point => {
    wobbleX = wobbleX * 0.85 + random() * 0.6 * level;
    wobbleY = wobbleY * 0.85 + random() * 0.6 * level;
    const px = (x - cx) * scaleX;
    const py = (y - cy) * scaleY;
    return [
      cx + dx + px * Math.cos(angle) - py * Math.sin(angle) + wobbleX,
      cy + dy + px * Math.sin(angle) + py * Math.cos(angle) + wobbleY,
    ];
  });
  // Quick hands round off corners.
  return moved.map(([x, y], i): Point => {
    const before = moved[Math.max(0, i - 1)];
    const after = moved[Math.min(moved.length - 1, i + 1)];
    return [(before[0] + 2 * x + after[0]) / 4, (before[1] + 2 * y + after[1]) / 4];
  });
}

/** Moves and resizes a whole letter, as happens when writing on a blank square. */
export function placeLetter(strokes: Point[][], random: () => number): Point[][] {
  const scale = 0.82 + random() * 0.18;
  const dx = random() * 8;
  const dy = random() * 8;
  return strokes.map((stroke) =>
    stroke.map(([x, y]): Point => [54.5 + dx + (x - 54.5) * scale, 54.5 + dy + (y - 54.5) * scale])
  );
}
