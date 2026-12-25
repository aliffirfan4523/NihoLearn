// The eight cats of the street, out in the town: say hello to one and walk as it.
import { bigCat, catStep, COATS } from "@/lib/street/cat-art";
import { CATS, catOf, isCat, meowOf, type CatId, type StrayCat } from "@/lib/street/cats";
import type { TamaStep } from "@/lib/street/room-art";
import { picture, type Picture } from "@/lib/street/scenery";
import { art, type Game, type Row, type Save } from "./rooms/api";

const INK = "#2A1C18", PINK = "#FFC2CF", DEEP_PINK = "#F291A8";
/** Where the meows are: set by scripts/town25/build.mjs. */
declare const __MEOWS__: string;

/** Each cat's markings on the small front and back views. */
const MARKS: Record<CatId, (g: Parameters<Parameters<typeof picture>[3]>[0], back: boolean) => void> = {
  kinako: (g) => g.rect(6, 3, 1, 2, "#EBBF8B").rect(9, 3, 1, 2, "#EBBF8B"),
  mikan: (g, back) => { g.rect(7, 3, 2, 2, "#A84F1B"); if (back) g.rect(6, 10, 1, 3, "#A84F1B").rect(9, 10, 1, 3, "#A84F1B"); else g.rect(5, 7, 6, 3, "#FBE3C0"); },
  kuro: (g, back) => { if (!back) g.rect(7, 6, 2, 1, "#FFFFFF").rect(5, 7, 6, 3, "#FFFFFF").rect(6, 10, 4, 3, "#FFFFFF"); },
  mugi: (g, back) => { g.rect(3, 3, 3, 3, "#D08A55").rect(10, 3, 3, 3, "#51403A"); if (back) g.rect(8, 10, 4, 3, "#51403A"); else g.rect(5, 7, 6, 3, "#FFFFFF"); },
  tora: (g, back) => { for (const x of [5, 7, 10]) g.rect(x, 3, 1, 2, "#453633"); if (back) for (const y of [10, 12]) g.rect(4, y, 8, 1, "#453633"); else g.rect(5, 7, 6, 3, "#FBF4EA"); },
  buchi: (g, back) => { g.rect(3, 3, 4, 3, "#44343A"); if (back) g.rect(8, 10, 4, 3, "#44343A"); else g.rect(7, 6, 2, 2, "#44343A"); },
  koko: (g, back) => { if (!back) g.rect(5, 5, 6, 4, "#5C423A").rect(6, 4, 4, 6, "#5C423A"); },
  anzu: (g, back) => { g.rect(6, 3, 1, 2, "#D27C38").rect(9, 3, 1, 2, "#D27C38"); if (!back) g.rect(5, 7, 6, 3, "#FFF5E8").rect(6, 10, 4, 3, "#FFF5E8"); },
};

function turned(id: CatId, back: boolean, step: number): Picture {
  const c = COATS[id];
  const [left, right] = back ? [c.ears[1], c.ears[0]] : c.ears;
  return picture(`town-cat-${id}-${back}-${step}`, 16, 17, (g) => {
    g.rect(4, 9, 8, 5, c.fur).rect(5, 14 - (step === 1 ? 1 : 0), 2, 2, c.paws).rect(9, 14 - (step === 2 ? 1 : 0), 2, 2, c.paws);
    g.rect(3, 3, 10, 7, c.fur).rect(3, 1, 3, 2, left).rect(10, 1, 3, 2, right);
    if (c.fluffy) g.rect(2, 6, 1, 3, c.fur).rect(13, 6, 1, 3, c.fur);
    MARKS[id](g, back);
    if (back) g.rect(7, 7, 2, 6, c.tail).rect(7, 6, 3, 2, c.tailTip);
    g.outline(INK);
    if (!back) {
      const eye = id === "kuro" || id === "koko" ? c.eye : INK;
      g.rect(5, 5, 1, 2, eye).rect(10, 5, 1, 2, eye).rect(4, 7, 1, 1, PINK).rect(11, 7, 1, 1, PINK).rect(7, 7, 2, 1, id === "buchi" || id === "koko" ? "#14100E" : DEEP_PINK);
    }
    if (c.collar) g.rect(4, 9, 8, 1, c.collar);
  });
}

export type Sprites = Record<"side" | "down" | "up", HTMLCanvasElement[]>;
const made = new Map<CatId, Sprites>();
function sprites(id: CatId): Sprites {
  let s = made.get(id);
  if (!s) made.set(id, (s = {
    side: (["stand", "step", "stride"] as TamaStep[]).map((step) => art(catStep(id, step))),
    down: [0, 1, 2].map((step) => art(turned(id, false, step))),
    up: [0, 1, 2].map((step) => art(turned(id, true, step))),
  }));
  return s;
}

/** Where each looks out from, near where it lives on the old street. `room` puts it beside that building's door. */
const HOMES: Record<CatId, { x: number; y: number; where?: string }> = {
  kinako: { x: 40, y: 658 },
  mikan: { x: 716, y: 660 },
  kuro: { x: 1500, y: 660 },
  mugi: { x: 376, y: 218 },
  tora: { x: 724, y: 1016, where: "In Shop Town, by the vending machine." },
  buchi: { x: 548, y: 1016, where: "In Shop Town, among the shops." },
  koko: { x: 350, y: 1166 },
  anzu: { x: 776, y: 1180 },
};

export interface Stray extends StrayCat { wx: number; wy: number }

export function createCats(game: Game, save: Save, solid: (x: number, y: number) => boolean, volume: () => number) {
  const met = (): CatId[] => (Array.isArray(save.flags["cats.met"]) ? (save.flags["cats.met"] as unknown[]).filter(isCat) : []);
  const as = (): CatId | null => { const id = save.flags["cats.as"]; return isCat(id) && met().includes(id) ? id : null; };
  const whereIs = (id: CatId) => HOMES[id].where ?? catOf(id).where;

  /** Each stands on open ground, as near its home as there is room. */
  const strays: Stray[] = CATS.map((cat) => {
    const home = HOMES[cat.id];
    const free = (x: number, y: number) => [-8, 0, 8].every((dx) => [-3, 0, 6].every((dy) => !solid(x + dx, y + dy)));
    for (let d = 0; d < 200; d += 4) for (let a = 0; a < 24; a++) {
      const wx = Math.round(home.x + Math.cos((a / 24) * 2 * Math.PI) * d), wy = Math.round(home.y + Math.sin((a / 24) * 2 * Math.PI) * d);
      if (free(wx, wy)) return { ...cat, wx, wy };
    }
    return { ...cat, wx: home.x, wy: home.y };
  });

  const meows = new Map<CatId, HTMLAudioElement>();
  function meow(id: CatId) {
    if (!volume()) return;
    let a = meows.get(id);
    if (!a) meows.set(id, (a = new Audio(meowOf(id).replace("/meows", __MEOWS__))));
    a.volume = volume() / 100;
    a.currentTime = 0;
    // A meow that cannot be fetched is said instead.
    a.play().catch(() => game.speak("にゃあ"));
  }

  function walkAs(id: CatId | null) {
    save.flags["cats.as"] = id;
    game.keep();
    game.closeMenu();
    if (id) meow(id);
  }

  /** A cat up close: its name, a word for its coat, and the swap. */
  function hello(id: CatId) {
    const cat = catOf(id), now = as();
    if (!met().includes(id)) { save.flags["cats.met"] = [...met(), id]; game.keep(); }
    game.menu(`This is ${cat.name}`, [
      { label: `${cat.japanese}　にゃあ ♪`, sub: `${cat.name}, press to hear a meow`, icon: art(bigCat(id)), pick: () => meow(id) },
      { label: cat.coat.japanese, sub: `${cat.coat.romaji}, ${cat.coat.english}`, pick: () => game.speak(cat.coat.japanese) },
      { label: `Play as ${cat.name}`, pick: () => walkAs(id) },
      { label: now ? `Stay as ${catOf(now).name}` : "Stay as Tama", pick: () => game.closeMenu() },
    ], cat.about);
    meow(id);
  }

  /** Every cat: the ones met to walk as, and where to find the rest. */
  function list() {
    const now = as(), known = met();
    const rows: Row[] = [
      { label: "たま　Tama", sub: "Your own cat.", end: now ? "Play" : "Playing", pick: () => walkAs(null) },
      ...CATS.map((cat): Row => known.includes(cat.id)
        ? { label: `${cat.japanese}　${cat.name}`, sub: `${cat.coat.romaji}, ${cat.coat.english}`, icon: art(bigCat(cat.id)), end: now === cat.id ? "Playing" : "Play", pick: () => walkAs(cat.id) }
        : { label: "Not met yet", sub: whereIs(cat.id), disabled: true, pick: () => {} }),
    ];
    game.menu(`Cats: ${known.length} of ${CATS.length} met`, rows, undefined, "cats");
  }

  return {
    strays,
    met,
    as,
    hello,
    list,
    /** The pictures to walk as, or null for Tama. */
    sprites: () => { const id = as(); return id ? sprites(id) : null; },
    /** The cats still standing about: the one being played is not. */
    about: () => { const id = as(); return strays.filter((s) => s.id !== id); },
    /** One standing: side on, and turned to Tama when she is close. */
    picture: (s: Stray, close: boolean) => (close ? sprites(s.id).down[0] : sprites(s.id).side[0]),
  };
}
export type Cats = ReturnType<typeof createCats>;
