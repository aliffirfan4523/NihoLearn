/** A ride on something that moves: the buffalo cart and the glass boat. The sea slides past until it arrives. */
import { COCOA, DARK_WOOD, INK, WHITE, label, make, type Game, type Room, type RoomMaker } from "../rooms/api";
import { box, flat, oval, spot, thing, wall, type Line } from "../rooms/places-kit";
import { person, say } from "./isle1-kit";

interface Ride {
  ja: string; name: string; back: string; time: number; floor: [string, string]; wall: string;
  driver: () => HTMLCanvasElement; driverName: string;
  deck: { x: number; y: number; w: number; h: number; colour: string };
  /** What pulls or leads, in front of the deck. */
  front?: HTMLCanvasElement;
  /** A window in the floor to look down through. */
  glass?: boolean;
  talk: Line[]; looks: Line[];
}

export const ride = (o: Ride): RoomMaker => (game: Game) => {
  const W = 272, H = 184, d = o.deck;
  const driver = person(o.driver, d.x + d.w - 16, d.y + 20);
  let gone = 0, told = 0, seen = 0, arrived = false;
  // The far shore, redrawn as it slides by.
  const view = make(W - 8, 52, () => {});
  const glass = make(70, 34, () => {});
  const draw = () => {
    const g = view.getContext("2d")!, r = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const wide = W - 8, move = gone * 14;
    r(0, 0, wide, 52, o.wall); r(0, 34, wide, 18, "#2486C4");
    for (let i = 0; i < 3; i++) { const x = ((((i * 120 + 40 - move * 0.4) % 340) + 340) % 340) - 40; oval(g, x, 34, 32, 12, "#FBE9C4"); oval(g, x - 6, 24, 9, 7, "#2F8FA8"); r(x - 7, 26, 2, 10, COCOA); oval(g, x + 12, 28, 7, 5, "#24718C"); }
    for (let i = 0; i < 4; i++) oval(g, ((((i * 80 - move * 0.2) % 320) + 320) % 320) - 20, 8 + (i % 2) * 7, 14, 4, WHITE);
    r(0, 34, wide, 1, "#FBE9C4");
    for (let i = 0; i < 18; i++) r(((((i * 47 - move) % wide) + wide) % wide), 38 + ((i * 5) % 12), 7, 1, "#8FDDF4");
    if (!o.glass) return;
    const q = glass.getContext("2d")!, p = (x: number, y: number, w: number, h: number, c: string) => { q.fillStyle = c; q.fillRect(x, y, w, h); };
    box(p, 0, 0, 70, 34, "#8FDDF4"); p(2, 2, 66, 30, "#35B5E0");
    for (let i = 0; i < 6; i++) { const x = ((((i * 29 - move) % 90) + 90) % 90) - 10; oval(q, x, 30, 7, 5, ["#FF7F5C", "#F291A8", "#A98BEB"][i % 3]); p(x - 1, 22, 2, 7, "#FF7F5C"); }
    for (let i = 0; i < 4; i++) { const x = ((((i * 37 + move * 0.7) % 90) + 90) % 90) - 10, y = 8 + ((i * 11) % 16), c = ["#FFB938", WHITE, "#FF7F5C", "#4F7BD9"][i]; oval(q, x, y, 4, 3, c); p(x - 7, y - 2, 3, 5, c); p(x + 1, y - 1, 1, 1, INK); }
    p(2, 2, 66, 2, "rgba(255,255,255,.6)");
  };
  draw();
  const next = (list: Line[], i: number) => list[i % list.length];
  const room: Room = {
    ja: o.ja, name: o.name, w: W, h: H, floor: o.floor, wall: o.wall, shut: true,
    start: { x: d.x + 24, y: d.y + d.h - 8 },
    people: [driver],
    things: [
      flat(view, W / 2, 56),
      flat(make(W - 8, H - 64, (_, r) => { for (let i = 0; i < 70; i++) r((i * 89) % (W - 20), (i * 37) % (H - 70), 8, 1, "#8FDDF4"); }), W / 2, H - 6),
      flat(make(d.w, d.h, (_, r) => { box(r, 0, 0, d.w, d.h, d.colour); for (let y = 8; y < d.h - 3; y += 9) r(2, y, d.w - 4, 1, "rgba(42,28,24,.3)"); r(2, 2, d.w - 4, 3, DARK_WOOD); }), d.x + d.w / 2, d.y + d.h),
      ...(o.glass ? [flat(glass, d.x + d.w / 2, d.y + 54)] : []),
      // The rails keep Tama aboard.
      wall(d.x - 6, d.y + d.h + 6, 12, d.h + 16), wall(d.x + d.w + 6, d.y + d.h + 6, 12, d.h + 16),
      wall(d.x + d.w / 2, d.y + 6, d.w, 20), wall(d.x + d.w / 2, d.y + d.h + 14, d.w, 14),
      ...[d.x + 4, d.x + d.w - 4].flatMap((x) => [d.y + 14, d.y + d.h].map((y) => thing(make(6, 18, (_, r) => box(r, 0, 0, 6, 18, DARK_WOOD)), x, y))),
      ...(o.front ? [thing(o.front, d.x + d.w + 26, d.y + 50)] : []),
      flat(label(o.ja, 8), W / 2, H - 6),
    ],
    spots: [
      spot(driver.x - 6, driver.y + 14, "Talk", "はなす", () => say(game, o.driverName, next(o.talk, told++), driver)),
      spot(d.x + d.w / 2, d.y + 66, "Look", o.glass ? "ガラス" : "うみ", () => say(game, "タマ", next(o.looks, seen++))),
      spot(d.x + 18, d.y + d.h - 24, "Leave", "おりる", () => {
        if (!arrived) return say(game, o.driverName, ["まだ つきません。すわった まま おまちください。", "Mada tsukimasen. Suwatta mama omachi kudasai.", "We are not there yet. Please stay seated."], driver);
        say(game, o.driverName, ["ありがとうございました。あしもとに きを つけて ください。", "Arigatou gozaimashita. Ashimoto ni ki o tsukete kudasai.", "Thank you very much. Watch your step."], driver);
        game.enter(o.back);
      }),
    ],
    update(dt) {
      if (arrived) return;
      gone += dt;
      draw();
      if (gone >= o.time) { arrived = true; game.chime("bell"); game.toast("つきました！ おりましょう。 (We have arrived. Time to get off.)"); }
    },
  };
  return room;
};
