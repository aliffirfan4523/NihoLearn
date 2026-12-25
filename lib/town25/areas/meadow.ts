/** Ground that would otherwise be one flat colour: drifts of flowers, tufts of golden grass and pebbles.
 * Call it first in an area's paint, so that paths, water and floors cover it. */
import type { Draw } from "../rooms/api";

export function meadow(r: Draw, x0: number, y0: number, w: number, h: number) {
  const n = Math.round((w * h) / 620);
  for (let i = 0; i < n; i++) {
    // Spread evenly without falling into rows.
    const x = x0 + 4 + Math.floor(((i * 0.7548776662) % 1) * (w - 16)), y = y0 + 4 + Math.floor(((i * 0.5698402909) % 1) * (h - 14));
    const kind = i % 7;
    if (kind < 3) {
      const petal = ["#FFC2CF", "#FFF3DC", "#FFB938"][kind];
      for (const [dx, dy] of [[0, 0], [6, 3], [2, 6]]) { r(x + dx, y + dy + 1, 5, 3, petal); r(x + dx + 1, y + dy, 3, 5, petal); r(x + dx + 2, y + dy + 2, 1, 1, "#C97F1E"); }
    } else if (kind < 5) {
      for (const [dx, tall] of [[0, 3], [2, 6], [4, 4], [6, 2]]) { r(x + dx, y + 6 - tall, 1, tall, "#A98BEB"); r(x + dx, y + 6 - tall, 1, 1, "#FFD98A"); }
    } else if (kind === 5) { r(x, y + 1, 5, 2, "#A39699"); r(x + 1, y, 3, 1, "#E4D5CA"); r(x + 7, y + 3, 3, 2, "#A39699"); }
  }
}
