/**
 * How rooms work. A room module exports `rooms: Record<string, RoomMaker>`; the game calls the maker each time the
 * player goes in. Coordinates are scene pixels, the same as outdoors: a person is 14 x 25, Tama 16 x 17.
 * A room is `w` x `h`. The top WALL pixels are the back wall; the rest is floor. The way out is at the bottom middle.
 */
import { personArt, type LookId } from "@/lib/street/people-art";
import type { Picture } from "@/lib/street/scenery";

export const WALL = 56;
export const INK = "#2A1C18", COCOA = "#4B2A20", WOOD = "#C08A5A", DARK_WOOD = "#7A4B3A", WHITE = "#FFFFFF", CREAM = "#FFF3DC";
export const CORAL = "#FF7F5C", DARK_CORAL = "#D9553A", GOLD = "#FFB938", DARK_GOLD = "#C97F1E", WISTERIA = "#A98BEB", DARK_WISTERIA = "#7657B8";
export const LILAC = "#DCCEFC", PINK = "#FFC2CF", DEEP_PINK = "#F291A8", STONE = "#B8ADB0", RED = "#D63A4F", BLUE = "#4F7BD9", LIGHT_BLUE = "#9DB9F2";
// No green anywhere: the owner of the app asked for none.

export const FONT = "'Zen Kaku Gothic New','Noto Sans JP',sans-serif";

export type Draw = (x: number, y: number, w: number, h: number, colour: string) => void;
/** A small canvas drawn once. `r` fills a rectangle. */
export function make(w: number, h: number, draw: (g: CanvasRenderingContext2D, r: Draw) => void): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  draw(g, (x, y, rw, rh, colour) => { g.fillStyle = colour; g.fillRect(x, y, rw, rh); });
  return c;
}
/** The app's pixel pictures (lib/street/*-art.ts) as a canvas. */
export const art = (p: Picture) => make(p.width, p.height, (g) => p.layers.forEach((l) => { g.fillStyle = l.fill; g.fill(new Path2D(l.d)); }));
/** A board or price tag with words on it, drawn sharp (4 times its size in the scene). */
export const label = (text: string, size = 8, back = CREAM, ink = INK) => {
  const probe = document.createElement("canvas").getContext("2d")!;
  probe.font = `900 ${size}px ${FONT}`;
  const w = Math.ceil(probe.measureText(text).width) + 8;
  const sharp = make(w * 4, (size + 6) * 4, (g) => {
    g.scale(4, 4);
    const r: Draw = (x, y, rw, rh, colour) => { g.fillStyle = colour; g.fillRect(x, y, rw, rh); };
    r(0, 0, w, size + 6, INK); r(1, 1, w - 2, size + 4, back);
    g.fillStyle = ink; g.font = `900 ${size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(text, w / 2, (size + 6) / 2 + 0.5);
  });
  sharp.dataset.scale = "4";
  return sharp;
};
/** How big a picture is in the scene. Use these, not img.width, for anything that may be a label. */
export const sizeOf = (img: HTMLCanvasElement) => { const k = Number(img.dataset.scale ?? 1); return { w: img.width / k, h: img.height / k }; };

/** Drawn with its foot at `base`, centred on `x`. Nearer things (larger base) cover farther ones. */
export interface Thing {
  img: HTMLCanvasElement;
  x: number;
  base: number;
  /** The part that cannot be walked through: [width, height] up from the foot. */
  block?: [number, number];
  /** Lies on the floor or hangs on the wall: drawn under everyone. */
  flat?: boolean;
}

/** Somewhere to do something. Tama must be within `reach` (default 14) of (x, y), which has to be on open floor. */
export interface Spot {
  x: number;
  y: number;
  reach?: number;
  /** On the button: "Talk", "Read", "Take", "Pay", "Buy", "Sit" and so on. One or two short words. */
  label: string;
  /** Shown over it, usually the Japanese word. */
  name?: string;
  /** Where the floating marker hangs. Default y - 26. */
  mark?: number;
  act(): void;
}

export interface Actor { img: HTMLCanvasElement; x: number; y: number; /** Who it is, for talks. */ look?: LookId }
/** Everyone placed in the room being built, so the talk box can show a face. */
export const cast: Actor[] = [];
export const actor = (look: LookId, x: number, y: number): Actor => {
  const made = { img: art(personArt(look)), x, y, look };
  cast.push(made);
  return made;
};

export interface Room {
  /** In Japanese, on the sign. */
  ja: string;
  /** In English. */
  name: string;
  w: number;
  h: number;
  /** Two colours of floor tile. */
  floor: [string, string];
  wall: string;
  /** May be changed while the room is open, for example when something is taken from a shelf. */
  things: Thing[];
  spots: Spot[];
  people: Actor[];
  /** No way out on foot: a train that is moving. */
  shut?: boolean;
  /** Where Tama stands on coming in. Default: just inside the door. */
  start?: { x: number; y: number };
  /** Called every frame. */
  update?(dt: number): void;
  /** Set while Tama sits: the room draws her itself, and calling this (as trying to walk does) stands her up. */
  seated?(): void;
  /** Draws over the finished room, in room coordinates. */
  draw?(g: CanvasRenderingContext2D, t: number): void;
  /** Return false to keep Tama in, after saying why (an unpaid basket). */
  leave?(): boolean;
}
export type RoomMaker = (game: Game) => Room;

export interface Row {
  label: string;
  /** A reply that can also be said out loud, and whether it answers what was asked. */
  reply?: boolean;
  /** A letter in a practice square beside the words. */
  square?: string;
  /** Letters in a line of small squares under the words; the first is the next one. */
  tiles?: string[];
  /** What the row is in a quest list or the bag, when that changes how it looks. */
  kind?: "now" | "quest" | "locked" | "done" | "tool" | "book" | "thing" | "house" | "tile";
  /** A smaller second line: the reading and meaning. */
  sub?: string;
  /** Shown at the end of the row, such as a price. */
  end?: string;
  icon?: HTMLCanvasElement;
  disabled?: boolean;
  pick(): void;
}

/** Something that can be carried. Goods from lib/street/goods.ts are known already, by their ids. */
export interface Item { ja: string; romaji: string; en: string; icon?: HTMLCanvasElement }

export interface Save {
  yen: number;
  bag: Record<string, number>;
  /** Anything a room wants to remember. Prefix keys with the module's name. JSON only. */
  flags: Record<string, unknown>;
}

export interface Game {
  /** A speech box. `ja` is read aloud. `romaji` "" means a plain message, `en` may hold it. */
  say(who: string, ja: string, romaji: string, en: string, face?: HTMLCanvasElement): void;
  /** A list to choose from, over the room. Calling it again replaces the list. `note` is a line under the title. */
  menu(title: string, rows: Row[], note?: string, look?: "journal" | "bag" | "album" | "cats" | "tickets" | "coins" | "prices" | "calendar" | "pages" | "choices" | "quiz"): void;
  closeMenu(): void;
  /** Read it freely; change it through the methods below, or call keep() after changing flags. */
  save: Save;
  keep(): void;
  /** False if there is not enough money. */
  pay(yen: number): boolean;
  earn(yen: number): void;
  /** Teaches the game about an item that is not in goods.ts. */
  item(id: string, item: Item): void;
  give(id: string, n?: number): void;
  take(id: string, n?: number): boolean;
  speak(ja: string, who?: string, slow?: boolean, written?: string): void;
  /** Where Tama stands. */
  me(): { x: number; y: number };
  chime(kind: "good" | "bad" | "coin" | "door" | "pickup" | "bell"): void;
  /** A short line at the top that goes away by itself. */
  toast(text: string): void;
  /** Go to another room, such as from the platform onto the train. */
  enter(id: string): void;
  /** Leave the room and stand outside at a station: "square", "city", "old", "town" or "sea". */
  alight(stop: StopId): void;
  /** Why the story has not opened the town round a station yet, or "" once it is open. */
  closed(stop: StopId): string;
}

export type StopId = "square" | "city" | "old" | "town" | "sea";
/** The train's stops, in the order of the line. The room at each is "station-<id>". */
export const STOPS: { id: StopId; ja: string; romaji: string; name: string }[] = [
  { id: "old", ja: "ふるまち", romaji: "Furumachi", name: "Old Town" },
  { id: "square", ja: "えきまえ", romaji: "Ekimae", name: "Station Square" },
  { id: "city", ja: "とかい", romaji: "Tokai", name: "Katakana City" },
  { id: "town", ja: "しょうてんがい", romaji: "Shoutengai", name: "Shop Town" },
  { id: "sea", ja: "うみべ", romaji: "Umibe", name: "Seaside" },
];
