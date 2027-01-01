import type { Point } from "@/lib/strokes/geometry";

// The model only understands pictures drawn exactly like the ones it was
// trained on, so this repeats render() in ml/kana/data.py. Change both or neither.
export const SIZE = 48;
const MARGIN = 5;
const PEN = 1.25;

/** Strokes, in any units, to a size x size picture with 1 where there is ink. */
export function renderStrokes(strokes: Point[][], size = SIZE): Float32Array {
  const picture = new Float32Array(size * size);
  const all = strokes.flat();
  if (all.length === 0) return picture;

  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of all) {
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  const scale = (size - 2 * MARGIN) / Math.max(right - left, bottom - top, 1e-3);
  const place = ([x, y]: Point): Point => [
    (x - (left + right) / 2) * scale + size / 2,
    (y - (top + bottom) / 2) * scale + size / 2,
  ];

  const reach = PEN + 0.5;
  for (const stroke of strokes) {
    const points = stroke.map(place);
    if (points.length === 1) points.push(points[0]);
    for (let i = 1; i < points.length; i++) {
      const [[x0, y0], [x1, y1]] = [points[i - 1], points[i]];
      const [dx, dy] = [x1 - x0, y1 - y0];
      const length = Math.max(dx * dx + dy * dy, 1e-9);
      const lastColumn = Math.min(size - 1, Math.ceil(Math.max(x0, x1) + reach));
      const lastRow = Math.min(size - 1, Math.ceil(Math.max(y0, y1) + reach));
      for (let row = Math.max(0, Math.floor(Math.min(y0, y1) - reach - 1)); row <= lastRow; row++) {
        for (let column = Math.max(0, Math.floor(Math.min(x0, x1) - reach - 1)); column <= lastColumn; column++) {
          const [ox, oy] = [column + 0.5 - x0, row + 0.5 - y0];
          const t = Math.min(1, Math.max(0, (ox * dx + oy * dy) / length));
          const ink = Math.min(1, reach - Math.hypot(ox - t * dx, oy - t * dy));
          const at = row * size + column;
          if (ink > picture[at]) picture[at] = ink;
        }
      }
    }
  }
  return picture;
}
