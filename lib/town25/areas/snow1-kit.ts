/** What the rooms of Snow Country's first column share: talking, paying, saved flags and small pieces. */
import { art, make, COCOA, CREAM, DARK_WOOD, INK, WHITE, WOOD, type Actor, type Game } from "../rooms/api";
import { L, ask, payTray, reply, said, tell, yen, type Line, type Ware } from "../rooms/shops-kit";
import { box, oval } from "../rooms/places-kit";

export { art, L, ask, reply, said, tell, yen };
export type { Line, Ware };

export const flag = <T>(game: Game, key: string, or: T): T => (game.save.flags[`snow1_${key}`] as T | undefined) ?? or;
export function remember(game: Game, key: string, value: unknown) {
  game.save.flags[`snow1_${key}`] = value;
  game.keep();
}
export const close = (game: Game) => reply(L("またに します。", "mata ni shimasu", "Maybe later."), () => game.closeMenu());

/** Pay with coins and notes, hear about the change, then carry on. Says where to earn if the purse is too light. */
export function till(game: Game, who: string, face: Actor, price: number, done: () => void) {
  if (game.save.yen < price) {
    game.chime("bad");
    return tell(game, who, L("おかねが たりないようです。こおりの こやで しごとが できますよ。", "Okane ga tarinai you desu. Koori no koya de shigoto ga dekimasu yo.", `It costs ${yen(price)}. You can earn money at the ice carving hut in Snow Festival Park.`), face);
  }
  payTray(game, who, price, (down) => {
    if (!game.pay(price)) return game.closeMenu();
    game.chime("coin");
    game.closeMenu();
    if (down > price) game.toast(`おつり ${yen(down - price)} (your change)`);
    done();
  });
}

export const ware = (id: string, ja: string, romaji: string, en: string, price: number, icon: HTMLCanvasElement): Ware => ({ id, ja, romaji, en, price, icon });
export const know = (game: Game, wares: Ware[]) => wares.forEach((w) => game.item(w.id, { ja: w.ja, romaji: w.romaji, en: w.en, icon: w.icon }));

/* ── Small pictures used indoors ── */
export const shelf = (w: number) => make(w, 8, (_, r) => { box(r, 0, 0, w, 5, WOOD); r(3, 5, 2, 3, INK); r(w - 5, 5, 2, 3, INK); });
export const stove = () => make(26, 40, (g, r) => { r(11, 0, 5, 16, INK); r(12, 0, 3, 16, "#6A5E86"); box(r, 2, 14, 22, 22, "#3A2E50"); oval(g, 13, 25, 6, 6, INK); oval(g, 13, 25, 5, 5, "#FF7F5C"); r(11, 23, 4, 4, "#FFD98A"); r(4, 36, 4, 4, INK); r(18, 36, 4, 4, INK); });
/** A bowl with toppings in the given colours. */
export const bowl = (tops: string[], soup = "#E8A858") => make(22, 15, (g, r) => {
  oval(g, 11, 7, 11, 6, INK); oval(g, 11, 7, 10, 5, WHITE); oval(g, 11, 6, 8, 3.5, soup);
  tops.forEach((c, i) => { const x = 5 + (i % 3) * 5, y = 3 + Math.floor(i / 3) * 2; r(x, y, 4, 3, INK); r(x, y, 3, 2, c); });
  r(5, 11, 12, 3, INK); r(6, 11, 10, 2, "#D63A4F");
});
export const pot = () => make(60, 22, (g, r) => { box(r, 0, 6, 60, 16, "#6A5E86"); box(r, 3, 2, 54, 9, "#C9843E"); for (let x = 8; x < 52; x += 11) { oval(g, x + 3, 6, 4, 3, [CREAM, "#E8D0A0", "#8A7A86"][x % 3]); r(x + 3, 0, 1, 5, DARK_WOOD); } r(8, 15, 44, 2, COCOA); });
/** A potted branch of winter berries. */
export const berries = () => make(16, 26, (g, r) => {
  r(7, 8, 2, 10, DARK_WOOD); r(4, 11, 3, 1, DARK_WOOD); r(9, 9, 4, 1, DARK_WOOD);
  for (const [x, y] of [[4, 8], [8, 4], [12, 7], [6, 13], [11, 13], [9, 9]]) { oval(g, x, y, 2.6, 2.6, INK); oval(g, x, y, 1.8, 1.8, "#D63A4F"); r(x - 1, y - 1, 1, 1, WHITE); }
  box(r, 3, 17, 10, 9, "#4F7BD9"); r(4, 19, 8, 1, WHITE);
});
/** A rug with a border of little diamonds. */
export const rug = (w: number, h: number, colour: string) => make(w, h, (_, r) => {
  r(0, 0, w, h, INK); r(1, 1, w - 2, h - 2, colour); r(4, 4, w - 8, 1, CREAM); r(4, h - 5, w - 8, 1, CREAM);
  for (let x = 8; x < w - 8; x += 10) for (const y of [7, h - 10]) { r(x + 1, y, 2, 3, CREAM); r(x, y + 1, 4, 1, CREAM); }
});
