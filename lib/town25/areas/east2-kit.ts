/** What the rooms of the canal quarter and the hot spring town share. */
import { COCOA, CREAM, DARK_WOOD, INK, WHITE, make, type Actor, type Game, type Item } from "../rooms/api";
import { L, ask, payTray, reply, said, tell, yen } from "../rooms/shops-kit";
import { box } from "../rooms/places-kit";

export { L, ask, reply, said, tell, yen };
export type Said = ReturnType<typeof L>;

export const flag = <T>(game: Game, key: string, or: T): T => (game.save.flags[`east2.${key}`] as T | undefined) ?? or;
export function remember(game: Game, key: string, value: unknown) {
  game.save.flags[`east2.${key}`] = value;
  game.keep();
}
/** True if the purse holds enough. If not, says so, and where money comes from. */
export function canPay(game: Game, price: number, who: string, face?: Actor) {
  if (game.save.yen >= price) return true;
  game.chime("bad");
  tell(game, who, L("おかねが たりないようです。", "Okane ga tarinai you desu.", `It costs ${yen(price)} and you have ${yen(game.save.yen)}. The school quiz pays pocket money, and the konbini ATM has cash.`), face);
  return false;
}
/** Coins and notes go on the tray, then the change comes back. */
export function settle(game: Game, who: string, face: Actor, price: number, done: () => void) {
  payTray(game, who, price, (down) => {
    if (!game.pay(price)) return;
    game.chime("coin");
    done();
    const change = down - price;
    const [ja, ro] = said(change);
    tell(game, who, change ? L(`${ja}えんの おかえしです。ありがとうございました。`, `${ro} en no okaeshi desu. Arigatou gozaimashita.`, `Here is ${yen(change)} change. Thank you very much.`)
      : L("ちょうど いただきます。ありがとうございました。", "Choudo itadakimasu. Arigatou gozaimashita.", "That is exactly right. Thank you very much."), face);
  });
}
export function give(game: Game, item: Item) {
  game.item(item.ja, item);
  game.give(item.ja);
}

/* ── Furniture ── */
export const stool = (colour = "#D63A4F") => make(14, 14, (_, r) => { box(r, 0, 0, 14, 7, colour); r(2, 1, 10, 1, "rgba(255,255,255,.4)"); box(r, 3, 6, 3, 8, DARK_WOOD); box(r, 8, 6, 3, 8, DARK_WOOD); });
export const cushion = (colour: string) => make(24, 13, (_, r) => { r(2, 0, 20, 13, INK); r(0, 2, 24, 9, INK); r(3, 1, 18, 11, colour); r(1, 3, 22, 7, colour); r(11, 5, 2, 2, WHITE); });
export const lanternArt = (colour = "#D63A4F", text = "") => make(16, 26, (g, r) => {
  r(7, 0, 2, 3, INK); box(r, 3, 2, 10, 4, COCOA); box(r, 0, 5, 16, 16, colour); box(r, 3, 20, 10, 4, COCOA); r(2, 9, 12, 1, "rgba(42,28,24,.3)"); r(2, 16, 12, 1, "rgba(42,28,24,.3)");
  g.fillStyle = CREAM; g.font = "900 9px 'Zen Kaku Gothic New',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 8, 13);
});
