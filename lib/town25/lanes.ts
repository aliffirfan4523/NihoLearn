/**
 * Roads and paths as trodden ways: they bend, swell and narrow, and their edges are ragged, where the game thinks
 * of them as plain rectangles. The wobble comes from the world's own coordinates, so two pieces that meet agree.
 */
import type { Draw } from "./rooms/api";

export type Rect = readonly [x: number, y: number, w: number, h: number];
export interface Ground { edge: string; base: string; light: string; dark: string; tuft?: string }
export const EARTH: Ground = { edge: "#A58BD8", base: "#DCC3AA", light: "#EDDCC6", dark: "#C9AC98", tuft: "#8D70D6" };

/** What can touch one way, worked out once for it: looking through the whole world at every step was slow. */
const NEAR = new Map<string, { calm: number[][]; built: number[][] }>();
/** More than a way ever strays from its line, with the room it keeps from what is beside it. */
const REACH = 40;

/** Where ways must behave: dead straight where they cross water, and only gently curved between the city's blocks. */
const CALM: { at: Rect; least: number }[] = [];
export const calmWays = (at: Rect, least = 0) => { CALM.push({ at, least }); NEAR.clear(); };

/** Where shops and houses stand: a way squeezes or steps aside to pass them, and never runs under them. */
const BUILT: Rect[] = [];
export const keepClear = (at: Rect) => { BUILT.push(at); NEAR.clear(); };

const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
/** Smooth noise from -1 to 1. */
const noise = (t: number, seed: number) => {
  const i = Math.floor(t), f = t - i, ease = f * f * (3 - 2 * f);
  return (hash(i + seed) * (1 - ease) + hash(i + 1 + seed) * ease) * 2 - 1;
};

function around([x, y, w, h]: Rect) {
  const key = `${x},${y},${w},${h}`;
  let near = NEAR.get(key);
  if (near) return near;
  const along = w >= h, [from, to, side, thick] = along ? [y, y + h, y, h] : [x, x + w, x, w];
  near = { calm: [], built: [] };
  for (const { at: [cx, cy, cw, ch], least } of CALM) {
    const [a0, a1, b0, b1] = along ? [cx, cx + cw, cy, cy + ch] : [cy, cy + ch, cx, cx + cw];
    if (to > b0 && from < b1) near.calm.push([a0, a1, least]);
  }
  for (const [bx, by, bw, bh] of BUILT) {
    const [a0, a1, b0, b1] = along ? [bx, bx + bw, by, by + bh] : [by, by + bh, bx, bx + bw];
    if (b1 > side - REACH && b0 < side + thick + REACH) near.built.push([a0, a1, b0, b1]);
  }
  NEAR.set(key, near);
  return near;
}

/** How far a way has wandered from its line, and how far each of its sides, at one point along it. */
export function wander(rect: Rect, at: number) {
  const [x, y, w, h] = rect, near_ = around(rect);
  const along = w >= h, long = along ? w : h, thick = along ? h : w, line = along ? y + h / 2 : x + w / 2;
  const seed = Math.round(line) * 7 + (along ? 0 : 3);
  let still = 1;
  for (const [a0, a1, least] of near_.calm) still = Math.min(still, least + Math.max(0, a0 - at, at - a1) / 70);
  const bend = Math.min(24, long / 12, thick * 0.8) * still;
  const off = (noise(at / 92, seed) * 0.8 + noise(at / 37, seed + 40) * 0.2) * bend;
  // Now and then a way spreads out where many feet have stood, and pinches where few have.
  const swell = Math.min(5, thick / 6) * still, ragged = Math.min(2.5, thick / 8) * still;
  const side = (s: number) => noise(at / 61, s) * swell + noise(at / 13, s + 7) * ragged;
  let near = side(seed + 80), far = side(seed + 120);
  // The two sides of the way here, drawn in from anything built beside it; further off, it eases back.
  const start = along ? y : x, lo = start + off - near, hi = start + thick + off + far;
  let from = lo, to = hi;
  for (const [a0, a1, b0, b1] of near_.built) {
    const ease = Math.max(0, a0 - at, at - a1) * 0.7;
    if (ease > 48 || b1 + 3 <= lo - 3 || b0 - 3 >= hi + 3) continue;
    if (b0 + b1 < line * 2) from = Math.max(from, b1 + 3 - ease);
    else to = Math.min(to, b0 - 3 + ease);
  }
  // Never thinner than a path: where there is less room than that, keep to the freer side.
  const least = Math.min(14, thick);
  if (to - from < least) { if (from > lo) to = from + least; else from = to - least; }
  near += lo - from;
  far += to - hi;
  return { off, near, far };
}

export function onLane(rect: Rect, px: number, py: number, by = 0) {
  const [x, y, w, h] = rect, along = w >= h;
  const at = along ? px : py, across = along ? py : px, from = along ? x : y, long = along ? w : h;
  if (at < from - by || at >= from + long + by) return false;
  const { off, near, far } = wander(rect, at);
  const side = along ? y : x, thick = along ? h : w;
  return across >= side + off - near - by && across < side + thick + off + far + by;
}

const STEP = 3;
/** One way, `grow` pixels wider all round, in one colour, with its ends rounded off. */
function fill(r: Draw, rect: Rect, colour: string, grow: number) {
  const [x, y, w, h] = rect, along = w >= h, from = along ? x : y, long = along ? w : h, side = along ? y : x, thick = along ? h : w;
  for (let at = from - grow; at < from + long + grow; at += STEP) {
    const { off, near, far } = wander(rect, at), end = Math.min(at - (from - grow), from + long + grow - at);
    const round = end < 9 ? Math.round((9 - end) * Math.min(1, thick / 30)) : 0;
    const a = Math.round(side + off - near - grow) + round, b = Math.round(side + thick + off + far + grow) - round;
    const piece = Math.min(STEP, from + long + grow - at);
    if (b > a) r(along ? at : a, along ? a : at, along ? piece : b - a, along ? b - a : piece, colour);
  }
}

/** Worn stones, grit and grass creeping in from the sides. */
function strew(r: Draw, rect: Rect, ground: Ground) {
  const [x, y, w, h] = rect, along = w >= h, from = along ? x : y, long = along ? w : h, side = along ? y : x, thick = along ? h : w;
  const put = (at: number, across: number, wide: number, high: number, colour: string) => r(along ? at : across, along ? across : at, along ? wide : high, along ? high : wide, colour);
  const count = Math.round((long * thick) / 150);
  for (let i = 0; i < count; i++) {
    const seed = x * 3 + y * 5 + i * 11;
    const at = Math.round(from + 3 + hash(seed) * (long - 12)), { off, near, far } = wander(rect, at);
    const across = Math.round(side + off - near + 2 + hash(seed + 1) * Math.max(0, thick + near + far - 9));
    const kind = i % 4;
    if (kind === 0) { put(at + 1, across, 5, 1, ground.light); put(at, across + 1, 7, 3, ground.light); put(at + 1, across + 4, 6, 1, ground.dark); }
    else put(at, across, kind === 1 ? 3 : 2, kind === 1 ? 2 : 1, kind === 2 ? ground.light : ground.dark);
  }
  if (!ground.tuft) return;
  for (let at = from + 6, i = 0; at < from + long - 6; at += 13, i++) {
    const { off, near, far } = wander(rect, at), top = hash(at + side) > 0.5;
    const edge = Math.round(top ? side + off - near : side + thick + off + far);
    if (i % 5 === 4) continue;
    for (const [dx, tall] of [[0, 3], [2, 5], [4, 2]]) put(at + dx, edge - tall + (top ? 2 : 3), 1, tall, ground.tuft);
  }
}

/** Every edge first and then every floor, so that ways which meet run into one another. */
export function lanes(r: Draw, rects: readonly Rect[], ground: Ground = EARTH) {
  for (const rect of rects) fill(r, rect, ground.edge, 2);
  for (const rect of rects) fill(r, rect, ground.base, 0);
  for (const rect of rects) strew(r, rect, ground);
}
