/** What the rooms of the farm hill and the ski village share. */
import { INK, make, type Actor, type Game } from "../rooms/api";
import { L, ask, payTray, reply, said, tell, yen, type Ware } from "../rooms/shops-kit";

export { L, ask, reply, tell, yen };
export type Said = ReturnType<typeof L>;

export const flag = <T>(game: Game, key: string, or: T): T => (game.save.flags[`snow2.${key}`] as T | undefined) ?? or;
export function remember(game: Game, key: string, value: unknown) {
  game.save.flags[`snow2.${key}`] = value;
  game.keep();
}
/** Coins and notes go on the tray, then the change comes back and `done` runs. */
export function buy(game: Game, who: string, face: Actor | undefined, price: number, done: () => void) {
  if (game.save.yen < price) {
    game.chime("bad");
    return tell(game, who, L("おかねが たりないようです。", "Okane ga tarinai you desu.", `It costs ${yen(price)}. You can earn money by helping at the dairy barn, or use a konbini ATM.`), face);
  }
  payTray(game, who, price, (down) => {
    if (!game.pay(price)) return;
    game.chime("coin");
    done();
    const change = down - price;
    const [ja] = said(change);
    if (change) game.toast(`${ja}えんの おつりです。 (${yen(change)} change)`);
    else game.toast("ちょうど いただきます。 (Exactly right.)");
  });
}
export const ware = (ja: string, romaji: string, en: string, price: number, icon: HTMLCanvasElement): Ware => ({ id: ja, ja, romaji, en, price, icon });
export function give(game: Game, w: Ware) {
  game.item(w.id, { ja: w.ja, romaji: w.romaji, en: w.en, icon: w.icon });
  game.give(w.id);
}
/** A small picture for the bag and the lists. */
export const icon = (w: number, h: number, draw: (r: (x: number, y: number, w: number, h: number, c: string) => void, box: (x: number, y: number, w: number, h: number, c: string) => void) => void) =>
  make(w, h, (_, r) => draw(r, (x, y, bw, bh, c) => { r(x, y, bw, bh, INK); r(x + 1, y + 1, bw - 2, bh - 2, c); }));
