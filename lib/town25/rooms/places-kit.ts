/** Shared bits for the public places: talking through menus, saved flags, and small pieces of furniture. */
import { COCOA, CREAM, DARK_WOOD, INK, LIGHT_BLUE, WHITE, WOOD, make, type Draw, type Game, type RoomMaker, type Row, type Spot, type Thing } from "./api";

/** A line to learn: Japanese, romaji, English. */
export type Line = [ja: string, romaji: string, en: string];

/** A list with what was said above it. */
export function ask(game: Game, title: string, [ja, romaji, en]: Line, rows: Row[]) {
  game.menu(title, rows, `${ja}\n${romaji}\n${en}`);
  game.speak(ja);
}
/** Something to choose that Tama says. */
export const reply = ([ja, romaji, en]: Line, pick: () => void, end?: string): Row => ({ label: ja, sub: `${romaji} / ${en}`, end, pick });
/** Several lines, one after another. */
export function pages(game: Game, title: string, lines: Line[], done: () => void, i = 0) {
  ask(game, title, lines[i], [{ label: i < lines.length - 1 ? "つぎ" : "はい", sub: i < lines.length - 1 ? "tsugi / Next" : "hai / OK", end: `${i + 1}/${lines.length}`,
    pick: () => (i < lines.length - 1 ? pages(game, title, lines, done, i + 1) : done()) }]);
}
/** Close the list and speak in the speech box. */
export function tell(game: Game, who: string, [ja, romaji, en]: Line, face?: HTMLCanvasElement) {
  game.closeMenu();
  game.say(who, ja, romaji, en, face);
}

export const shuffle = <T>(list: T[]) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
/** Steps that have to be done in the right order. A wrong choice only asks again. */
export function inOrder(game: Game, title: string, steps: Line[], done: () => void) {
  const next = (i: number, choices: Line[], wrong: boolean) => {
    if (i === steps.length) return done();
    const head: Line = wrong ? ["ちがいます。もういちど。", "Chigaimasu. Mou ichido.", "Not that one. Try again."]
      : i === 0 ? ["さいしょは どれですか。", "Saisho wa dore desu ka.", "Which comes first?"]
      : ["つぎは どれですか。", "Tsugi wa dore desu ka.", `Which comes next? (${i + 1} of ${steps.length})`];
    ask(game, title, head, choices.map((step) => reply(step, () => {
      if (step === steps[i]) { game.chime("pickup"); next(i + 1, choices.filter((c) => c !== step), false); }
      else { game.chime("bad"); next(i, choices, true); }
    })));
  };
  next(0, shuffle(steps), false);
}

export const today = () => new Date().toLocaleDateString("sv");
export const flag = <T>(game: Game, key: string, or: T): T => (game.save.flags[`places.${key}`] as T | undefined) ?? or;
export function remember(game: Game, key: string, value: unknown) {
  game.save.flags[`places.${key}`] = value;
  game.keep();
}

/** Says what to do on coming in, unless the room has said something of its own. */
export const withHints = (rooms: Record<string, RoomMaker>, hints: Record<string, string>): Record<string, RoomMaker> => Object.fromEntries(
  Object.entries(rooms).map(([id, maker]): [string, RoomMaker] => [id, (game) => {
    let spoke = false;
    const heard: Game = Object.create(game);
    heard.toast = (text) => { spoke = true; game.toast(text); };
    const room = maker(heard);
    if (hints[id] && !spoke) game.toast(hints[id]);
    return room;
  }]),
);

/* ── Furniture ── */
export const thing = (img: HTMLCanvasElement, x: number, base: number, block?: [number, number]): Thing => ({ img, x, base, block });
export const flat = (img: HTMLCanvasElement, x: number, base: number): Thing => ({ img, x, base, flat: true });
/** Something lying on a counter or table: seen with its foot at `y`, drawn after the furniture whose foot is `under`. */
export function on(img: HTMLCanvasElement, x: number, y: number, under: number): Thing {
  const k = Number(img.dataset.scale ?? 1);
  const tall = make(img.width, img.height + (under + 0.5 - y) * k, () => {});
  tall.getContext("2d")!.drawImage(img, 0, 0);
  tall.dataset.scale = String(k);
  return { img: tall, x, base: under + 0.5 };
}
/** Something in the way that has no picture of its own. */
export const wall = (x: number, base: number, w: number, h: number): Thing => ({ img: make(1, 1, () => {}), x, base, block: [w, h] });
export const spot = (x: number, y: number, label: string, name: string, act: () => void, more?: Partial<Spot>): Spot => ({ x, y, label, name, act, ...more });

/** A filled rectangle with a dark outline. */
export const box = (r: Draw, x: number, y: number, w: number, h: number, colour: string) => { r(x, y, w, h, INK); r(x + 1, y + 1, w - 2, h - 2, colour); };
export const oval = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, colour: string) => {
  g.fillStyle = colour; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
};

/** A counter seen from the front, with a wooden top. */
export const counterArt = (w: number, front = WOOD, top = CREAM) => make(w, 22, (_, r) => {
  box(r, 0, 0, w, 7, top); box(r, 1, 6, w - 2, 16, front); r(2, 7, w - 4, 2, "rgba(42,28,24,.25)");
  for (let x = 12; x < w - 6; x += 14) r(x, 9, 1, 11, DARK_WOOD);
});
export const tableArt = (w: number, h = 18, top = WOOD) => make(w, h, (_, r) => {
  box(r, 0, 0, w, h - 6, top); r(2, 2, w - 4, 1, "rgba(255,255,255,.4)"); box(r, 2, h - 7, 4, 7, DARK_WOOD); box(r, w - 6, h - 7, 4, 7, DARK_WOOD);
});
export const benchArt = (w: number, colour = LIGHT_BLUE) => make(w, 16, (_, r) => {
  box(r, 0, 0, w, 7, colour); box(r, 0, 6, w, 6, colour); r(1, 8, w - 2, 1, "rgba(42,28,24,.25)");
  r(3, 12, 3, 4, INK); r(w - 6, 12, 3, 4, INK);
});
/** A mat or a marked part of the floor. */
export const floorMat = (w: number, h: number, colour: string) => make(w, h, (_, r) => { r(0, 0, w, h, colour); r(3, 3, w - 6, 1, WHITE); r(3, h - 4, w - 6, 1, WHITE); r(3, 3, 1, h - 6, WHITE); r(w - 4, 3, 1, h - 6, WHITE); });
export const windowArt = (w: number, h: number) => make(w, h, (_, r) => {
  box(r, 0, 0, w, h, DARK_WOOD); r(3, 3, w - 6, h - 6, LIGHT_BLUE); r(3, h - 11, w - 6, 8, "#C6D8F8");
  r(Math.floor(w / 2) - 1, 3, 2, h - 6, DARK_WOOD); r(5, 6, 6, 2, WHITE); r(8, 8, 8, 2, WHITE); r(w - 12, 10, 6, 2, WHITE);
});
export const clockArt = () => make(14, 14, (g, r) => { oval(g, 7, 7, 7, 7, INK); oval(g, 7, 7, 5.5, 5.5, WHITE); r(6, 3, 1, 5, INK); r(7, 7, 3, 1, INK); });
export const paperArt = (w: number, h: number, back = WHITE, ink = COCOA) => make(w, h, (_, r) => {
  box(r, 0, 0, w, h, back); r(3, 3, w - 6, 2, "#D63A4F"); for (let y = 8; y < h - 3; y += 3) r(3, y, w - 6 - (y % 2) * 4, 1, ink);
});
/** A vase with a sprig of blossom, or of maple. */
export const vaseArt = (petal = "#FFC2CF", pot = "#7657B8") => make(14, 22, (g, r) => {
  r(6, 7, 1, 8, DARK_WOOD); r(4, 9, 3, 1, DARK_WOOD); r(7, 6, 3, 1, DARK_WOOD);
  for (const [x, y] of [[5, 4], [10, 5], [3, 8], [8, 2]]) { oval(g, x, y, 2.6, 2.6, petal); r(x, y, 1, 1, WHITE); }
  box(r, 3, 13, 8, 9, pot); r(4, 15, 6, 1, WHITE);
});
