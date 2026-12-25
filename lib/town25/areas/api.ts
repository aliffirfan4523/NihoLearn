/**
 * How a new area of the map is made. Each area module exports `areas: Area[]`.
 * Coordinates are world pixels: a person is 14 x 25, Tama 16 x 17, a small house about 72 x 76.
 */
import type { LookId } from "@/lib/street/people-art";
import type { TreeKind } from "@/lib/street/scenery";
import type { RoomMaker, Draw } from "../rooms/api";

export type Line = [ja: string, romaji: string, en: string];
export interface HouseLook {
  /** tiled: cottage roof. city: flat roof, `floors` high. old: deep roof with turned-up ends, lattice. shop: awning. hut: plank roof. */
  style: "tiled" | "city" | "old" | "shop" | "hut";
  wall: string; roof: string; shade: string; light: string; noren: string;
  /** 64 to 160. */
  wide: number;
  /** Japanese, on the board over the door. */
  sign: string;
  floors?: number;
}
export interface DoorInfo { room: string; title: string; romaji: string; note: string }

/** A new character, with a face and a recorded voice of their own. */
export interface Folk {
  /** Unique, lowercase: it names the folder of recordings. Prefix it with your module name. */
  id: string;
  name: string;
  /** For the voice actor, in Japanese: age, sex, manner. Like the entries in scripts/voices/people.json. */
  voice: string;
  /** Draws them: 14 x 25, facing the viewer. Called once. */
  draw(): HTMLCanvasElement;
  x: number;
  y: number;
  walk?: [number, number];
  /** Two to four lines. */
  lines: Line[];
}

/** Someone already on the street or in a room, whose lines are recorded. */
export type Voiced = Pick<Folk, "id" | "name" | "voice" | "lines">;

export interface World {
  /** A picture standing with its foot at (x, base), centred on x. `block` is the solid part [w, h] up from the foot.
   * `fade` turns it thin when Tama walks behind it. Add { flat: true } for no shadow. */
  add(img: HTMLCanvasElement, x: number, base: number, block?: [number, number], fade?: boolean, flat?: boolean): void;
  /** Something that cannot be walked on: water, cliffs. */
  block(x0: number, y0: number, x1: number, y1: number): void;
  /** A house of the usual kind, with a door that opens the room. The door is at (x + wide / 2 - 23, base). */
  house(look: HouseLook, x: number, base: number, door: DoorInfo): void;
  /** A door on a picture of your own, at (x, y) on open ground just below it. `ja` is what it is called. */
  door(x: number, y: number, ja: string, door: DoorInfo): void;
  tree(kind: TreeKind, x: number, y: number): void;
  person(look: LookId, name: string, x: number, y: number, lines: Line[], walk?: [number, number]): void;
  folk(who: Folk): void;
  voiced(who: Voiced): void;
  /** Glows in the evening and at night. */
  light(x: number, y: number, radius: number): void;
  /** A signpost that can be read. */
  sign(x: number, y: number, ja: string, note: string): void;
}

export interface Area {
  name: string;
  /** Kana with spaces. */
  ja: string;
  /** [x0, y0, x1, y1]. Stay inside it. */
  box: [number, number, number, number];
  /** Where the map button puts Tama. Open ground, on a road. */
  go: { x: number; y: number };
  /** One hidden kana: tucked behind something, on open ground. */
  letter: { kana: string; x: number; y: number };
  /** Draws your ground once, in world coordinates, before the roads are drawn over it. */
  paint(g: CanvasRenderingContext2D, r: Draw): void;
  build(world: World): void;
  /** Rooms behind your doors. Prefix ids with your area, so they stay unique. */
  rooms: Record<string, RoomMaker>;
  /** Filled in by the game. */
  folkList?: Voiced[];
}
