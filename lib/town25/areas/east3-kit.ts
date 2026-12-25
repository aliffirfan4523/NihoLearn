/** What the rooms of this column share: saved flags, talking, and a few pieces of scenery. */
import { COCOA, DARK_WOOD, INK, actor, make, type Actor, type Game } from "../rooms/api";
import type { LookId } from "@/lib/street/people-art";
import { box, type Line } from "../rooms/places-kit";

export const flag = <T>(game: Game, key: string, or: T): T => (game.save.flags[`east3.${key}`] as T | undefined) ?? or;
export function remember(game: Game, key: string, value: unknown) {
  game.save.flags[`east3.${key}`] = value;
  game.keep();
}
export const say = (game: Game, who: string, [ja, romaji, en]: Line, face?: Actor) => { game.closeMenu(); game.say(who, ja, romaji, en, face?.img); };
export const person = (look: LookId, x: number, y: number) => actor(look, x, y);
/** Pays, or says kindly that there is not enough and where money can be earned. */
export function paid(game: Game, price: number) {
  if (game.pay(price)) { game.chime("coin"); return true; }
  game.chime("bad");
  say(game, "おみせの ひと", ["おかねが たりないようです。はなの こやで しごとが できますよ。", "Okane ga tarinai you desu. Hana no koya de shigoto ga dekimasu yo.", "Not enough money. You can earn some at the flower hut on Komorebi Hill."]);
  return false;
}
export const yen = (n: number) => `¥${n.toLocaleString("en")}`;

/** A wooden beam along the top of a wall with a paper lantern at each end. */
export const beam = (w: number) => make(w, 20, (_, r) => {
  r(0, 0, w, 5, COCOA); r(0, 5, w, 1, INK);
  for (const x of [8, w - 18]) { r(x + 4, 5, 1, 3, INK); box(r, x, 7, 10, 12, "#FF7F5C"); r(x + 2, 10, 6, 1, "#D9553A"); r(x + 2, 14, 6, 1, "#D9553A"); }
});
/** Shelves against a wall, with whatever is drawn on them. */
export const shelves = (w: number, put: (r: (x: number, y: number, wide: number, high: number, c: string) => void) => void) => make(w, 40, (_, r) => {
  box(r, 0, 0, w, 40, DARK_WOOD); r(2, 2, w - 4, 36, "#5B3A2E"); r(1, 19, w - 2, 3, "#C08A5A"); r(1, 36, w - 2, 3, "#C08A5A"); put(r);
});
