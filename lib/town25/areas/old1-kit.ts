/** What the rooms of old1 share: saved flags, paying, and furniture of an old town. */
import { COCOA, CREAM, DARK_CORAL, DARK_WOOD, GOLD, INK, RED, STONE, WHITE, WOOD, make, type Actor, type Game } from "../rooms/api";
import { box, oval, tell, type Line } from "../rooms/places-kit";

export const flag = <T>(game: Game, key: string, or: T): T => (game.save.flags[`old1.${key}`] as T | undefined) ?? or;
export function remember(game: Game, key: string, value: unknown) {
  game.save.flags[`old1.${key}`] = value;
  game.keep();
}
export const say = (game: Game, who: string, line: Line, face?: Actor) => tell(game, who, line, face?.img);
/** Pays, or says kindly that there is not enough and where money can be earned. */
export function paid(game: Game, price: number) {
  if (game.pay(price)) { game.chime("coin"); return true; }
  game.chime("bad");
  say(game, "おみせの ひと", ["おかねが たりないようです。わがしやさんで しごとが できますよ。", "Okane ga tarinai you desu. Wagashiya-san de shigoto ga dekimasu yo.", "Not enough money. You can earn some at the sweet shop on the lane below."]);
  return false;
}
export const yen = (n: number) => `¥${n.toLocaleString("en")}`;

/* ── Furniture ── */
/** A paper sliding screen. */
export const shoji = (w: number, h = 40) => make(w, h, (_, r) => {
  box(r, 0, 0, w, h, DARK_WOOD); r(2, 2, w - 4, h - 4, CREAM);
  for (let x = 2; x < w - 3; x += 11) r(x, 2, 1, h - 4, WOOD);
  for (let y = 10; y < h - 4; y += 9) r(2, y, w - 4, 1, WOOD);
  r(Math.floor(w / 2) - 1, 1, 2, h - 2, DARK_WOOD);
});
/** A hanging scroll with words written downwards. */
export const scroll = (text: string) => {
  const c = make(80, 200, (g, r) => {
    g.scale(4, 4);
    r(2, 0, 16, 2, INK); r(3, 2, 14, 44, "#8D70D6"); r(5, 7, 10, 34, CREAM); r(1, 46, 18, 3, INK); r(3, 4, 14, 1, GOLD); r(3, 43, 14, 1, GOLD);
    g.fillStyle = INK; g.font = "900 7px 'Klee One','Noto Sans JP',serif"; g.textAlign = "center"; g.textBaseline = "middle";
    [...text].forEach((ch, i) => g.fillText(ch, 10, 12 + i * (30 / Math.max(3, text.length))));
  });
  c.dataset.scale = "4";
  return c;
};
/** A paper lantern on a wooden stand. */
export const andon = () => make(14, 30, (_, r) => { r(4, 20, 2, 10, DARK_WOOD); r(8, 20, 2, 10, DARK_WOOD); box(r, 1, 4, 12, 18, "#FFE0A8"); box(r, 0, 1, 14, 4, DARK_WOOD); r(3, 10, 8, 1, WOOD); r(3, 16, 8, 1, WOOD); });
export const cushion = (c: string) => make(22, 10, (g) => { oval(g, 11, 5, 11, 5, INK); oval(g, 11, 4.5, 10, 4, c); oval(g, 11, 4, 2, 1, GOLD); });
export const lowTable = (w: number) => make(w, 16, (_, r) => { box(r, 0, 0, w, 9, COCOA); r(2, 2, w - 4, 1, "rgba(255,255,255,.3)"); box(r, 3, 8, 4, 8, DARK_WOOD); box(r, w - 7, 8, 4, 8, DARK_WOOD); });
export const umbrella = (c = RED) => make(46, 52, (g, r) => {
  r(22, 16, 2, 36, DARK_WOOD);
  for (let y = 0; y < 16; y++) { const half = 6 + y * 1.1; r(23 - half - 1, 2 + y, half * 2 + 2, 1, INK); r(23 - half, 2 + y, half * 2, 1, c); }
  for (const x of [-14, -7, 0, 7, 14]) r(23 + x, 12, 1, 6, DARK_CORAL);
  r(5, 18, 36, 2, WHITE); r(21, 0, 4, 3, INK); r(16, 49, 14, 3, STONE);
});
