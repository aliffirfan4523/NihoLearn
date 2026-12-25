/** Outdoor pictures for the canal quarter and the hot spring town: crisp small words, moving pictures, shared bits. */
import { COCOA, CREAM, DARK_WOOD, FONT, GOLD, INK, WOOD, make, type Draw } from "../rooms/api";

export const X0 = 2600;

type Painter = (g: CanvasRenderingContext2D, r: Draw, t: number) => void;
const painted: { c: HTMLCanvasElement; paint: Painter; moves: boolean }[] = [];
const words_: string[] = [];

const redraw = (p: (typeof painted)[number], t: number) => {
  const g = p.c.getContext("2d")!;
  g.clearRect(0, 0, p.c.width, p.c.height);
  p.paint(g, (x, y, w, h, colour) => { g.fillStyle = colour; g.fillRect(x, y, w, h); }, t);
};
/** A picture that may be drawn again: once when the letters have loaded and, if it moves, a few times a second. */
export function pic(w: number, h: number, paint: Painter, moves = false) {
  const c = make(w, h, () => {});
  const p = { c, paint, moves };
  painted.push(p);
  redraw(p, 0);
  return c;
}
let started = false;
export function start() {
  if (started) return;
  started = true;
  document.fonts.load(`900 10px ${FONT}`, words_.join("")).then(() => { shapes.clear(); painted.forEach((p) => redraw(p, 0)); });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  setInterval(() => { const t = performance.now() / 1000; for (const p of painted) if (p.moves && performance.now() - ((p.c as { shownAt?: number }).shownAt ?? -1e9) < 500) redraw(p, t); }, 160);
}

/** Words drawn with hard edges, so they stay readable when the town is enlarged. */
export function words(g: CanvasRenderingContext2D, text: string, cx: number, cy: number, size: number, colour: string) {
  words_.push(text);
  // Letter shapes are worked out once: moving pictures ask for the same words many times a second.
  const key = `${size}|${text}`;
  let found = shapes.get(key);
  if (!found) shapes.set(key, (found = shape(text, size)));
  g.fillStyle = colour;
  const left = Math.round(cx - found.w / 2), top = Math.round(cy - found.h / 2);
  for (const [x, y] of found.dots) g.fillRect(left + x, top + y, 1, 1);
}
const shapes = new Map<string, ReturnType<typeof shape>>();
function shape(text: string, size: number) {
  const probe = document.createElement("canvas").getContext("2d")!;
  probe.font = `900 ${size}px ${FONT}`;
  const w = Math.ceil(probe.measureText(text).width) + 4, h = size + 6;
  const c = make(w, h, (t) => { t.font = `900 ${size}px ${FONT}`; t.textAlign = "center"; t.textBaseline = "middle"; t.fillText(text, w / 2, h / 2); });
  const data = c.getContext("2d")!.getImageData(0, 0, w, h).data;
  const dots: [number, number][] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 105) dots.push([x, y]);
  return { w, h, dots };
}
/** A board with words on it. */
export function board(g: CanvasRenderingContext2D, r: Draw, x: number, y: number, w: number, h: number, text: string, back = CREAM, ink = INK, size = 10) {
  r(x, y, w, h, INK); r(x + 1, y + 1, w - 2, h - 2, GOLD); r(x + 2, y + 2, w - 4, h - 4, back);
  words(g, text, x + w / 2, y + h / 2, size, ink);
}
export const oval = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, colour: string) => {
  g.fillStyle = colour; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
};
export const block = (r: Draw, x: number, y: number, w: number, h: number, colour: string) => { r(x, y, w, h, INK); r(x + 1, y + 1, w - 2, h - 2, colour); };

/** A paper lantern, 9 wide and 13 high. */
export function lantern(r: Draw, x: number, y: number, colour = "#D63A4F", lit = "#FF7F5C") {
  r(x + 2, y, 5, 2, INK); r(x + 1, y + 2, 7, 9, INK); r(x, y + 3, 9, 7, INK);
  r(x + 1, y + 3, 7, 7, colour); r(x + 3, y + 3, 3, 7, lit); r(x + 1, y + 5, 7, 1, "rgba(42,28,24,.3)"); r(x + 1, y + 8, 7, 1, "rgba(42,28,24,.3)");
  r(x + 2, y + 11, 5, 2, INK);
}
/** A curtain of `n` flaps over a door. */
export function noren(r: Draw, x: number, y: number, w: number, h: number, colour: string) {
  const n = Math.max(2, Math.round(w / 8));
  for (let i = 0; i < n; i++) { const a = x + Math.round((i * w) / n), b = x + Math.round(((i + 1) * w) / n); r(a, y, b - a - 1, h, colour); r(a + 1, y + h - 4, 2, 2, CREAM); }
  r(x - 1, y - 1, w + 2, 2, DARK_WOOD);
}
/** Puffs that rise and fade: a picture to stand over hot water. */
export const steam = (w: number, h: number, seed: number) => pic(w, h, (g, _, t) => {
  for (let i = 0; i < Math.ceil(w / 7); i++) {
    const rise = (t * 9 + i * 17 + seed * 7) % (h - 8);
    g.globalAlpha = 0.6 * (1 - rise / h);
    oval(g, 6 + ((i * 13 + seed * 5) % Math.max(1, w - 12)) + Math.sin(t + i + seed) * 2, h - 5 - rise, 3 + rise / 12, 2.5 + rise / 14, "#FFFFFF");
  }
  g.globalAlpha = 1;
}, true);

/* ── Street furniture both areas use ── */
export const lampPost = () => make(11, 34, (_, r) => { r(4, 12, 3, 22, INK); r(5, 12, 1, 21, "#75645C"); block(r, 0, 0, 11, 13, "#FFE0A8"); r(0, 0, 11, 3, DARK_WOOD); r(5, 3, 1, 9, DARK_WOOD); r(2, 32, 7, 2, INK); });
export const crates = () => make(22, 24, (_, r) => { for (const [x, y] of [[0, 12], [11, 12], [5, 1]]) { block(r, x, y, 11, 12, WOOD); r(x + 2, y + 3, 7, 1, DARK_WOOD); r(x + 2, y + 7, 7, 1, DARK_WOOD); } });
export const barrel = () => make(14, 18, (g, r) => { block(r, 1, 2, 12, 16, WOOD); r(1, 5, 12, 2, COCOA); r(1, 13, 12, 2, COCOA); oval(g, 7, 3, 6, 2.5, INK); oval(g, 7, 3, 5, 1.6, "#D9A875"); });
export const redBench = () => make(30, 14, (_, r) => { block(r, 0, 2, 30, 6, "#D63A4F"); r(2, 3, 26, 1, "#FF7F5C"); r(3, 8, 3, 6, INK); r(24, 8, 3, 6, INK); });
