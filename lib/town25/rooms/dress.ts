/**
 * The bones of every indoor room, so that no room is a bare box and each region is known at a glance:
 * timber and paper in the Old Capital, logs and a warm stove light in Snow Country, shells and nets on the
 * Coral Isles, rafters and golden bamboo by the lake, lamps and panelling in the city.
 * One picture per room, laid under everything else, so it never covers a sign or a person and never blocks a path.
 */
import { STREETS } from "@/lib/street/shops";
import { CORAL, CREAM, DARK_CORAL, DARK_GOLD, DARK_WOOD, GOLD, INK, LILAC, PINK, WALL, WHITE, WOOD, make, type Draw, type Room, type RoomMaker, type Thing } from "./api";

type Style = "city" | "japan" | "snow" | "isle" | "lake";

/** Water, sky, sand and rock: these have no walls or boards to dress. */
const OPEN_AIR = new Set([
  "east3-deer", "east3-island", "snow2-slope", "snow2-ride", "isle1-ride", "isle1-reef", "isle1-dive", "isle1-glassboat",
  "isle2-ride", "isle2-tank", "lake1-boats", "lake1-grapes", "old2-boat", "old2-ride", "train",
]);
const KANJI = new Set<string>(STREETS.kanji.map((shop) => (shop.id === "school" ? "old-school" : shop.id)));

function styleOf(id: string): Style {
  if (id.startsWith("snow")) return "snow";
  if (id.startsWith("isle")) return "isle";
  if (id.startsWith("lake")) return "lake";
  if (/^(old|east1|east3)/.test(id) || /^east2-(ryokan|yuya|ashiyu|manju)/.test(id) || /^(teahouse|shrine|onsen)/.test(id) || KANJI.has(id)) return "japan";
  return "city";
}

const SHADE = "rgba(42,28,24,.16)", LINE = "rgba(42,28,24,.2)", SHINE = "rgba(255,255,255,.3)";

function glow(g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number) {
  for (const k of [1, 0.66, 0.36]) {
    g.fillStyle = "rgba(255,224,150,.11)"; g.beginPath(); g.ellipse(x, y, rx * k, ry * k, 0, 0, Math.PI * 2); g.fill();
  }
}

/** A hanging light, its cord from the top of the wall. */
function lamp(r: Draw, x: number, style: Style) {
  r(x, 4, 1, 6, INK);
  if (style === "japan") {
    r(x - 4, 9, 9, 12, INK); r(x - 3, 10, 7, 10, CORAL); r(x - 3, 13, 7, 1, DARK_CORAL); r(x - 3, 16, 7, 1, DARK_CORAL); r(x - 2, 21, 5, 2, INK);
  } else if (style === "snow") {
    r(x - 4, 10, 9, 2, INK); r(x - 3, 12, 7, 8, INK); r(x - 2, 13, 5, 6, GOLD); r(x, 13, 1, 6, INK);
  } else {
    r(x - 2, 10, 5, 2, INK); r(x - 5, 12, 11, 4, INK); r(x - 4, 12, 9, 3, style === "isle" ? LILAC : CREAM); r(x - 2, 16, 5, 2, GOLD);
  }
}

function wallBones(g: CanvasRenderingContext2D, r: Draw, w: number, style: Style) {
  const low = WALL - 6;
  if (style === "japan") {
    // A dark head beam with a lattice under it, and posts.
    r(4, 4, w - 8, 4, DARK_WOOD); r(4, 8, w - 8, 1, INK);
    for (let x = 8; x < w - 6; x += 5) r(x, 9, 1, 4, LINE);
    r(4, 13, w - 8, 1, DARK_WOOD);
    for (const x of [4, w - 10]) { r(x, 4, 6, low - 4, DARK_WOOD); r(x + (x < 9 ? 5 : 0), 4, 1, low - 4, INK); }
    r(10, low - 9, w - 20, 1, DARK_WOOD); r(10, low - 8, w - 20, 8, SHADE);
  } else if (style === "snow") {
    // Logs, and a string of little lights.
    for (let y = 9; y < low; y += 9) { r(4, y, w - 8, 1, LINE); r(4, y + 1, w - 8, 1, SHINE); }
    for (const x of [4, w - 9]) for (let y = 4; y < low - 6; y += 9) { r(x, y, 5, 8, INK); r(x + 1, y + 1, 3, 6, WOOD); }
    for (let x = 12, i = 0; x < w - 12; x += 14, i++) { const y = 6 + (i % 2); r(x, 4, 1, y - 4, INK); r(x - 1, y, 3, 3, [GOLD, CORAL, LILAC, WHITE][i % 4]); }
  } else if (style === "isle") {
    // White-washed boards and a garland of shells.
    for (let x = 16; x < w - 6; x += 18) r(x, 4, 1, low - 4, SHADE);
    for (let x = 6, i = 0; x < w - 8; x += 11, i++) {
      const y = 5 + Math.round(Math.sin(((x % 66) / 66) * Math.PI) * 4);
      r(x, y - 1, 11, 1, DARK_WOOD); r(x + 3, y, 5, 4, INK); r(x + 4, y, 3, 3, [PINK, WHITE, CORAL, LILAC][i % 4]);
    }
    r(4, low - 7, w - 8, 7, SHADE); r(4, low - 8, w - 8, 1, WHITE);
  } else if (style === "lake") {
    // Rafters and tied golden bamboo in the corners.
    r(4, 4, w - 8, 3, DARK_WOOD); r(4, 7, w - 8, 1, INK);
    for (let x = 30; x < w - 20; x += 46) { r(x, 7, 5, 6, DARK_WOOD); r(x, 13, 5, 1, INK); }
    for (const at of [5, w - 19]) {
      for (let i = 0; i < 3; i++) { const x = at + i * 5, top = 8 + (i % 2) * 5; r(x, top, 4, low - top, INK); r(x + 1, top, 2, low - top, GOLD); for (let y = top + 8; y < low; y += 11) r(x + 1, y, 2, 1, DARK_GOLD); }
      r(at - 1, low - 16, 16, 3, DARK_WOOD);
    }
    r(20, low - 8, w - 40, 8, SHADE); r(20, low - 9, w - 40, 1, DARK_WOOD);
  } else {
    // A picture rail and panelling.
    r(4, 8, w - 8, 1, LINE); r(4, 9, w - 8, 1, SHINE);
    r(4, low - 12, w - 8, 12, SHADE); r(4, low - 13, w - 8, 1, DARK_WOOD); r(4, low - 14, w - 8, 1, SHINE);
    for (let x = 12; x < w - 14; x += 22) { r(x, low - 10, 16, 1, LINE); r(x, low - 3, 16, 1, SHINE); r(x, low - 10, 1, 8, LINE); }
  }
  const at = w > 200 ? [Math.round(w * 0.09) + 14, w - Math.round(w * 0.09) - 14] : [26, w - 26];
  for (const x of at) lamp(r, x, style);
  return at;
}

function floorBones(g: CanvasRenderingContext2D, r: Draw, w: number, h: number, style: Style, lamps: number[]) {
  const top = WALL + 3, bottom = h - 4;
  if (style === "japan") {
    // Tatami edged in dark cloth, laid across and along in turn.
    for (let y = top, row = 0; y < bottom; y += 32, row++) {
      for (let x = 4 - (row % 2) * 32; x < w - 4; x += 64) r(x, y, 1, Math.min(32, bottom - y), LINE);
      r(4, y, w - 8, 2, SHADE);
    }
  } else if (style === "city") {
    for (let x = 36; x < w - 8; x += 32) r(x, top, 1, bottom - top, "rgba(42,28,24,.08)");
  } else {
    // Boards, with their joints staggered.
    const gap = style === "isle" ? 16 : 12;
    for (let y = top + gap, row = 0; y < bottom; y += gap, row++) {
      r(4, y, w - 8, 1, LINE);
      for (let x = 20 + (row % 3) * 23; x < w - 8; x += 69) r(x, y - gap + 1, 1, gap - 1, LINE);
    }
  }
  if (style === "isle") for (let i = 0; i < 10; i++) {
    const x = i % 2 ? 9 + (i * 3) % 12 : w - 14 - (i * 5) % 12, y = top + 8 + ((i * 37) % Math.max(1, bottom - top - 24));
    r(x + 1, y, 3, 1, WHITE); r(x, y + 1, 5, 2, i % 3 ? PINK : WHITE); r(x + 2, y + 1, 1, 2, DARK_CORAL);
  }
  // The walls throw a little shade, and each lamp a pool of light.
  r(4, top, 5, bottom - top, SHADE); r(w - 9, top, 5, bottom - top, SHADE);
  for (const x of lamps) glow(g, x, WALL + 18, 30, 12);
  glow(g, w / 2, h - 20, 34, 14);
}

function bones(room: Room, style: Style): Thing {
  const { w, h } = room;
  const img = make(w, h, (g, r) => floorBones(g, r, w, h, style, wallBones(g, r, w, style)));
  return { img, x: w / 2, base: h, flat: true };
}

/** Gives every room its bones. A room that fills its list of things afresh gets them back on the next frame. */
export const dressed = (rooms: Record<string, RoomMaker>): Record<string, RoomMaker> => Object.fromEntries(
  Object.entries(rooms).map(([id, maker]): [string, RoomMaker] => [id, OPEN_AIR.has(id) || id.startsWith("platform") ? maker : (game) => {
    const room = maker(game);
    const deco = bones(room, styleOf(id));
    const keep = () => { if (room.things[0] !== deco) room.things.unshift(deco); };
    keep();
    const update = room.update?.bind(room);
    room.update = (dt) => { update?.(dt); keep(); };
    return room;
  }]),
);
