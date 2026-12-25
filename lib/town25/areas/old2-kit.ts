/** What the merchant side of the Old Capital shares: saved flags, talking, paying and a few bits of scenery. */
import { COCOA, CORAL, DARK_CORAL, INK, actor, make, type Actor, type Draw, type Game } from "../rooms/api";
import type { LookId } from "@/lib/street/people-art";
import { box, oval, type Line } from "../rooms/places-kit";

export const flag = <T>(game: Game, key: string, or: T): T => (game.save.flags[`old2.${key}`] as T | undefined) ?? or;
export function remember(game: Game, key: string, value: unknown) {
  game.save.flags[`old2.${key}`] = value;
  game.keep();
}
export const say = (game: Game, who: string, [ja, romaji, en]: Line, face?: Actor) => { game.closeMenu(); game.say(who, ja, romaji, en, face?.img); };
export const person = (look: LookId, x: number, y: number) => actor(look, x, y);
export const yen = (n: number) => `¥${n.toLocaleString("en")}`;
/** Pays, or says where money can be earned. */
export function paid(game: Game, price: number) {
  if (game.pay(price)) { game.chime("coin"); return true; }
  game.chime("bad");
  say(game, "おみせの ひと", ["おかねが たりないようです。たこぽんで アルバイトが できますよ。", "Okane ga tarinai you desu. Takopon de arubaito ga dekimasu yo.", "Not enough money. You can work part-time at Takopon on Harapeko Street."]);
  return false;
}

/** A picture that is painted again as time passes. */
export function moving(w: number, h: number, paint: (g: CanvasRenderingContext2D, r: Draw, t: number) => void) {
  let t = 0;
  const img = make(w, h, () => {});
  const g = img.getContext("2d")!;
  const r: Draw = (x, y, rw, rh, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), rw, rh); };
  const step = (dt: number) => { t += dt; g.clearRect(0, 0, w, h); paint(g, r, t); };
  step(0);
  return { img, step };
}

/** A beam along the top of a wall with a paper lantern at each end. */
export const beam = (w: number) => make(w, 20, (_, r) => {
  r(0, 0, w, 5, COCOA); r(0, 5, w, 1, INK);
  for (const x of [8, w - 18]) { r(x + 4, 5, 1, 3, INK); box(r, x, 7, 10, 12, CORAL); r(x + 2, 10, 6, 1, DARK_CORAL); r(x + 2, 14, 6, 1, DARK_CORAL); }
});

/* ── Things that fill a room ── */
export const standLamp = () => make(16, 34, (g, r) => { r(7, 20, 2, 12, INK); r(3, 31, 10, 3, COCOA); oval(g, 8, 12, 8, 11, INK); oval(g, 8, 12, 7, 10, "#FFE0A8"); for (const y of [6, 12, 17]) r(2, y, 12, 1, "#F5B85A"); r(4, 0, 8, 2, INK); });
export const barrel = (c = "#C08A5A") => make(20, 24, (g, r) => { box(r, 1, 3, 18, 21, c); oval(g, 10, 4, 9, 3, INK); oval(g, 10, 4, 8, 2, "#D9A875"); for (const y of [8, 19]) r(1, y, 18, 2, COCOA); for (const x of [6, 13]) r(x, 10, 1, 9, "rgba(42,28,24,.3)"); });
export const jars = (w: number, colours: string[]) => make(w, 34, (_, r) => {
  box(r, 0, 0, w, 34, "#7A4B3A"); r(2, 2, w - 4, 30, "#5B3A2E"); r(1, 16, w - 2, 3, "#C08A5A"); r(1, 30, w - 2, 3, "#C08A5A");
  for (let x = 4, i = 0; x < w - 9; x += 10, i++) for (const y of [6, 20]) { const c = colours[(i + (y > 9 ? 1 : 0)) % colours.length]; box(r, x, y, 7, 10, c); r(x + 2, y - 2, 3, 3, INK); r(x + 1, y + 3, 5, 3, "#FFF3DC"); }
});
export const poster = (back: string, mark: string) => make(22, 30, (g, r) => { box(r, 0, 0, 22, 30, back); oval(g, 11, 12, 7, 7, INK); oval(g, 11, 12, 6, 6, mark); for (const y of [22, 25]) r(4, y, 14, 1, INK); });
