/** What the areas and rooms of Coral Isles (east) share: colours, flags, paying, moving pictures. */
import { INK, make, type Actor, type Game, type Room, type Draw } from "../rooms/api";
import { L, ask, payTray, reply, tell, yen, said, type Ware, type Line as Said } from "../rooms/shops-kit";
import { oval } from "../rooms/places-kit";

export { L, ask, reply, tell, yen };

/* Sea and tiles. No green: the water leans to blue. */
export const SAND = "#FFF6E4", SAND_DOT = "#EBD9BC", SEA = "#35B4E4", SEA_PALE = "#8FDCF4", SEA_DEEP = "#2378C4", TILE = "#D9553A", TILE_LIGHT = "#FF7F5C", TILE_DARK = "#8F2F20";

export const flag = <T>(game: Game, key: string, or: T): T => (game.save.flags[`isle2.${key}`] as T | undefined) ?? or;
export function remember(game: Game, key: string, value: unknown) {
  game.save.flags[`isle2.${key}`] = value;
  game.keep();
}

/** Coins and notes go on the tray, the change comes back, then `done`. */
export function settle(game: Game, who: string, face: Actor, price: number, done: () => void) {
  payTray(game, who, price, (down) => {
    if (!game.pay(price)) return game.closeMenu();
    game.chime("coin");
    const change = down - price, [ja, ro] = said(change);
    const line: Said = change
      ? L(`${ja}えんの おかえしです。ありがとうございました。`, `${ro} en no okaeshi desu. arigatou gozaimashita.`, `Here is ${yen(change)} change. Thank you.`)
      : L("ちょうど いただきます。", "choudo itadakimasu.", "That is exactly right. Thank you.");
    ask(game, who, line, [reply(L("はい。", "hai.", "OK."), () => { game.closeMenu(); done(); })]);
  });
}

/** Registers something for the bag and gives it. The id is the Japanese word. */
export function gift(game: Game, ware: Ware, n = 1) {
  game.item(ware.id, { ja: ware.ja, romaji: ware.romaji, en: ware.en, icon: ware.icon });
  game.give(ware.id, n);
}
export const ware = (ja: string, romaji: string, en: string, price: number, w: number, h: number, draw: (g: CanvasRenderingContext2D, r: Draw) => void): Ware =>
  ({ id: ja, ja, romaji, en, price, icon: make(w, h, draw) });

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

/** A small fish swimming; `way` -1 looks left. */
export function swim(g: CanvasRenderingContext2D, x: number, y: number, colour: string, way: 1 | -1, stripe = "") {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(way, 1);
  oval(g, 0, 0, 6, 3.5, INK); oval(g, 0, 0, 5, 2.7, colour);
  g.fillStyle = INK; g.fillRect(-9, -3, 3, 6); g.fillStyle = colour; g.fillRect(-8, -2, 3, 4);
  if (stripe) { g.fillStyle = stripe; g.fillRect(-2, -3, 2, 6); }
  g.fillStyle = INK; g.fillRect(3, -1, 1, 1);
  g.restore();
}

/** Every room here is about this big and has a clear way up from the door. */
export const room = (ja: string, name: string, w: number, h: number, wall: string, floor: [string, string], more: Pick<Room, "people" | "things" | "spots"> & Partial<Room>): Room =>
  ({ ja, name, w, h, wall, floor, ...more });
