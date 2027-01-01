/** What the rooms of the southern islands share: saved flags, talking, paying and a few pieces of scenery. */
import { COCOA, DARK_WOOD, INK, make, type Actor, type Game } from "../rooms/api";
import { box, type Line } from "../rooms/places-kit";

export const flag = <T>(game: Game, key: string, or: T): T => (game.save.flags[`isle1.${key}`] as T | undefined) ?? or;
export function remember(game: Game, key: string, value: unknown) {
  game.save.flags[`isle1.${key}`] = value;
  game.keep();
}
export const say = (game: Game, who: string, [ja, romaji, en]: Line, face?: Actor) => { game.closeMenu(); game.say(who, ja, romaji, en, face?.img); };
export const person = (draw: () => HTMLCanvasElement, x: number, y: number): Actor => ({ img: draw(), x, y });
export const yen = (n: number) => `¥${n.toLocaleString("en")}`;
/** Pays, or says kindly that there is not enough and where money can be earned. */
export function paid(game: Game, price: number) {
  if (game.pay(price)) { game.chime("coin"); return true; }
  game.chime("bad");
  say(game, "おみせの ひと", ["おかねが たりないようです。ジュースやさんで アルバイトが できますよ。", "Okane ga tarinai you desu. Juusuya san de arubaito ga dekimasu yo.", "Not enough money. You can work part time at the juice stand in the old village."]);
  return false;
}
/** A shelf against the wall with jars and bowls on it. */
export const jars = (w: number, colours: string[]) => make(w, 36, (_, r) => {
  box(r, 0, 16, w, 4, DARK_WOOD); box(r, 0, 32, w, 4, DARK_WOOD);
  for (let x = 4, i = 0; x < w - 10; x += 13, i++) for (const y of [4, 20]) { box(r, x, y, 9, 12, colours[(i + (y > 10 ? 1 : 0)) % colours.length]); r(x + 2, y - 2, 5, 3, INK); r(x + 1, y + 4, 7, 1, COCOA); }
});
