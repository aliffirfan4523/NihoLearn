// The town seen from above and a little in front (2.5D). A trial behind a switch: see components/street/NewTown.tsx.
import { keepKeyboardInBoxes } from "./dialogs";
import { dialectNote } from "./dialect";
import { personArt, type LookId } from "@/lib/street/people-art";
import { tamaStep, type TamaStep } from "@/lib/street/room-art";
import { tree, torii, vending, postbox, picture, type Picture, type TreeKind } from "@/lib/street/scenery";
import { stoneLantern, streetLamp, pagoda, pine, parasol, sail } from "@/lib/street/town-art";
import { STREETS } from "@/lib/street/shops";
import { PLACES } from "@/lib/street/town";
import { skyOf, type Weather } from "@/lib/street/sky";
import { TOWNSFOLK } from "@/lib/street/townsfolk";
import { GOODS, isGood, type GoodId } from "@/lib/street/goods";
import { goodArt, wornArt } from "@/lib/street/town-art";
import { ROOMS } from "./rooms";
import * as words_ from "./words";
import { createMap, type TownMap } from "./mapview";
import { EXITS, HIGH, REGIONS, WIDE, ZONES, regionAt, zoneAt } from "./zones";
import { airport } from "./airport";
import { BENCHES, POSTBOXES, VENDING, outdoorSpots, type Outdoor } from "./outdoor";
import { padOpen, openPad } from "./pad";
import { createCats, type Cats } from "./cats";
import { createLetters, type Hidden, type Letters, LETTERS } from "./letters";
import { createStory } from "./story/play";
import { closeWriter, writing } from "./story/write";
import { questPeople, questVoices } from "./side/quests";
import { festival } from "./festivals";
import { createAlive, type Alive } from "./alive";
import { nameOfLine, spokenLine } from "@/lib/voices/recording";
import { storyVoices } from "./story/voices";
import roomVoices from "./room-voices.json";
import { appPref, setAppPref } from "./apppref";
import { speaker } from "./speaking";
import { jobTalk } from "./jobs";
import { meetBoss } from "./boss";
import { icon, type IconName } from "./pixicons";
import { glossed } from "./gloss";
import { calmWays, keepClear, lanes, onLane, wander } from "./lanes";
import { EXTRA } from "./areas";
import { AIRPORT_SIGN, airportTerminal, facade } from "./facades";
import { hasTalks, openTalk } from "./friends";
import { openFishing } from "./fishing";
import { WALL, cast, sizeOf, type Game, type Item, type Room, type Row, type Save, type Spot, type StopId, type Thing as RoomThing } from "./rooms/api";

const INK = "#2A1C18", COCOA = "#4B2A20", WOOD = "#C08A5A", DARK_WOOD = "#7A4B3A", WHITE = "#FFFFFF", CREAM = "#FFF3DC";
const CORAL = "#FF7F5C", DARK_CORAL = "#D9553A", GOLD = "#FFB938", DARK_GOLD = "#C97F1E", WISTERIA = "#A98BEB", DARK_WISTERIA = "#7657B8";
const LILAC = "#DCCEFC", PINK = "#FFC2CF", DEEP_PINK = "#F291A8", STONE = "#B8ADB0", RED = "#D63A4F", BLUE = "#4F7BD9", LIGHT_BLUE = "#9DB9F2";


type Ctx = CanvasRenderingContext2D;
function make(w: number, h: number, draw: (g: Ctx, r: (x: number, y: number, w: number, h: number, c: string) => void) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  draw(g, (x, y, rw, rh, colour) => { g.fillStyle = colour; g.fillRect(x, y, rw, rh); });
  return c;
}
const art = (p: Picture) => make(p.width, p.height, (g) => p.layers.forEach((l) => { g.fillStyle = l.fill; g.fill(new Path2D(l.d)); }));

/** The same picture with no colour yet, for a shop whose letters are not written. */
function faded(src: HTMLCanvasElement) {
  return make(src.width, src.height, (g) => {
    g.drawImage(src, 0, 0);
    const img = g.getImageData(0, 0, src.width, src.height);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      const light = (d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15) / 255;
      d[i] = 90 + light * 140;
      d[i + 1] = 76 + light * 138;
      d[i + 2] = 140 + light * 112;
    }
    g.putImageData(img, 0, 0);
  });
}

/* ── Tama, from the front and the back. From the side it is the walking cat already in the app. ── */
function catTurned(back: boolean, step: number): Picture {
  return picture(`turned-${back}-${step}`, 16, 17, (g) => {
    const l = step === 1 ? 1 : 0, rt = step === 2 ? 1 : 0;
    g.rect(4, 9, 8, 5, WHITE).rect(5, 14 - l, 2, 2, WHITE).rect(9, 14 - rt, 2, 2, WHITE);
    g.rect(3, 3, 10, 7, WHITE).rect(3, 1, 3, 2, back ? COCOA : CORAL).rect(10, 1, 3, 2, back ? CORAL : COCOA);
    g.rect(3, 3, 3, 2, back ? COCOA : CORAL).rect(10, 3, 3, 2, back ? CORAL : COCOA);
    if (back) g.rect(5, 10, 4, 3, CORAL).rect(7, 7, 2, 7, COCOA).rect(8, 6, 2, 2, COCOA);
    g.outline(INK);
    if (!back) {
      g.rect(5, 5, 1, 2, INK).rect(10, 5, 1, 2, INK).rect(4, 7, 1, 1, PINK).rect(11, 7, 1, 1, PINK).rect(7, 7, 2, 1, DEEP_PINK);
      g.rect(4, 9, 8, 1, RED).rect(7, 10, 2, 2, GOLD);
    } else g.rect(4, 9, 8, 1, RED);
  });
}
const cat = {
  side: (["stand", "step", "stride"] as TamaStep[]).map((s) => art(tamaStep(s))),
  down: [0, 1, 2].map((s) => art(catTurned(false, s))),
  up: [0, 1, 2].map((s) => art(catTurned(true, s))),
};

/* ── The whole map ── */
const W = WIDE, H = HIGH;
/** The first streets end here; the newer areas lie east of it. */
const OLD = 2000;
const SEA = 1196;

/* ── Buildings: the roof seen from above and the front wall, so there is depth to walk behind ── */
type Style = "tiled" | "city" | "old" | "shop" | "hut";
interface Look { style: Style; wall: string; roof: string; shade: string; light: string; noren: string; wide: number; sign: string; floors?: number }
const boardWidth = (look: Look) => Math.min(look.wide - 16, Math.max(34, look.sign.length * 11 + 8));

function building(look: Look) {
  const { style, wall, roof, shade, light, noren } = look;
  const w = look.wide, floors = look.floors ?? 1;
  const front = style === "city" ? 28 + floors * 14 : 28;
  const top = style === "city" ? 26 : style === "old" ? 46 : 44;
  const h = front + top + 4;
  return make(w, h, (_, r) => {
    const f = h - front - 1; // where the front wall starts
    if (style === "city") {
      // A flat roof with a low wall round it and a box on top.
      r(4, f - 26, w - 8, 28, INK); r(5, f - 25, w - 10, 26, roof); r(8, f - 22, w - 16, 18, shade);
      r(w - 26, f - 20, 14, 11, INK); r(w - 25, f - 19, 12, 9, STONE); r(w - 23, f - 17, 8, 2, INK);
    } else {
      if (style !== "hut") { r(w - 20, 2, 9, 14, INK); r(w - 19, 3, 7, 12, STONE); }
      r(5, 8, w - 10, f - 10, INK); r(6, 9, w - 12, f - 12, roof); r(6, 9, w - 12, 11, light);
      for (let y = 13; y < f - 4; y += 5) {
        r(6, y, w - 12, 1, shade);
        if (style !== "hut") for (let x = 8 + ((y % 10) === 3 ? 0 : 4); x < w - 8; x += 8) r(x, y - 4, 1, 4, shade);
      }
      if (style === "hut") for (let x = 12; x < w - 12; x += 14) r(x, 9, 7, f - 12, light);
      r(4, 18, w - 8, 4, INK); r(5, 19, w - 10, 2, shade);
      r(2, f - 5, w - 4, 5, INK); r(3, f - 4, w - 6, 2, light); r(3, f - 2, w - 6, 1, shade);
      if (style === "old") {
        // Roof ends that turn up.
        for (const x of [0, w - 6]) { r(x, f - 9, 6, 7, INK); r(x + 1, f - 8, 4, 5, light); }
        r(w / 2 - 10, 4, 20, 6, INK); r(w / 2 - 9, 5, 18, 4, shade);
      }
    }
    r(7, f, w - 14, front + 1, INK); r(8, f, w - 16, front, wall);
    r(8, f, w - 16, 3, "rgba(42,28,24,.28)");
    const ground = h - 1;
    if (style === "city") {
      for (let floor = 0; floor < floors; floor++) for (let x = 13; x < w - 20; x += 15) { const y = f + 5 + floor * 14; r(x, y, 11, 9, INK); r(x + 1, y + 1, 9, 7, floor % 2 ? LILAC : LIGHT_BLUE); r(x + 5, y + 1, 1, 7, DARK_WISTERIA); }
      r(8, ground - 25, w - 16, 3, noren);
    } else { r(8, f, 3, front, DARK_WOOD); r(w - 11, f, 3, front, DARK_WOOD); }
    // Door with a curtain.
    const dx = w - 31;
    r(dx, ground - 21, 17, 21, INK); r(dx + 1, ground - 20, 15, 20, DARK_WOOD); r(dx + 3, ground - 17, 11, 17, "#5B3A2E");
    for (let i = 0; i < 3; i++) { r(dx + 2 + i * 5, ground - 20, 4, 9, noren); r(dx + 3 + i * 5, ground - 18, 2, 2, CREAM); }
    // Window, or lattice in the old town.
    const ww = Math.min(30, w - 48);
    r(13, ground - 19, ww, 13, INK); r(14, ground - 18, ww - 2, 11, style === "old" ? "#FFE0A8" : LILAC);
    if (style === "old") for (let x = 17; x < 12 + ww; x += 4) r(x, ground - 18, 1, 11, DARK_WOOD);
    else { r(13 + ww / 2, ground - 18, 2, 11, DARK_WOOD); r(14, ground - 13, ww - 2, 1, DARK_WOOD); r(16, ground - 17, 3, 3, WHITE); }
    if (style === "shop" || style === "hut") for (let x = 9, i = 0; x < w - 9; x += 4, i++) r(x, ground - 27, Math.min(4, w - 9 - x), 4 + (i % 2), i % 2 ? WHITE : noren);
    // Sign board on the roof edge.
    const bw = boardWidth(look), bx = Math.round((w - bw) / 2), by = f - 17;
    r(bx - 1, by - 1, bw + 2, 17, INK); r(bx, by, bw, 15, GOLD); r(bx + 1, by + 1, bw - 2, 13, CREAM);
  });
}

/* ── Where things stand. A thing is drawn with its foot on `base`, and nearer things cover farther ones. ── */
interface Thing { img: HTMLCanvasElement; x: number; base: number; fade?: boolean; grey?: HTMLCanvasElement; area?: number; sign?: { text: string; dy: number; size: number }; flat?: boolean; room?: string; city?: boolean; /** The lesson house this is: grey until its letters are written. */ house?: string }
const things: Thing[] = [];
const blocks: [number, number, number, number][] = [];
function add(img: HTMLCanvasElement, x: number, base: number, block?: { w: number; h: number }, fade?: boolean) {
  const t: Thing = { img, x, base, fade };
  if (block) blocks.push([x - block.w / 2, base - block.h, x + block.w / 2, base]);
  things.push(t);
  return t;
}

const AREAS = [
  { name: "Station Square", ja: "えきまえ", x: 985, y: 700, box: [800, 486, 1215, 880] },
  { name: "Hiragana Street", ja: "ひらがな どおり", x: 420, y: 655, box: [0, 486, 800, 880] },
  { name: "Katakana City", ja: "カタカナ シティ", x: 1600, y: 655, box: [1215, 486, 2000, 880] },
  { name: "Old Town", ja: "かんじ の まち", x: 420, y: 215, box: [0, 0, 930, 486] },
  { name: "Blossom Park", ja: "さくら こうえん", x: 1080, y: 250, box: [930, 0, 2000, 486] },
  { name: "Shop Town", ja: "まち", x: 420, y: 1012, box: [0, 880, 2000, 1060] },
  { name: "Seaside", ja: "うみ", x: 1080, y: 1176, box: [0, 1060, 2000, 1320] },
] as const;
type Spot_ = { name: string; ja: string; x: number; y: number; box: readonly [number, number, number, number] };
const PLACES_ON_MAP: Spot_[] = [...AREAS, ...EXTRA.map((a) => ({ name: a.name, ja: a.ja, x: a.go.x, y: a.go.y, box: a.box }))];
const areaAt = (x: number, y: number) => PLACES_ON_MAP.findIndex(({ box: [x0, y0, x1, y1] }) => x >= x0 && x < x1 && y >= y0 && y < y1);

interface Door { x: number; y: number; title: string; ja: string; romaji: string; note: string; /** The room behind it. */ room?: string; /** Or what using it does. */ act?: () => void }
const doors: Door[] = [];
const lights: [number, number, number][] = [];

/** The lesson houses the app says are open. Null outside the app, where the town has no lessons to go by. */
const openHouses = (() => {
  const told = new URLSearchParams(location.hash.slice(1)).get("open");
  return told === null ? null : new Set(told.split(","));
})();
function lessonHouse(id: string, t: Thing) {
  if (!openHouses) return;
  t.house = id;
  t.grey ??= faded(t.img);
}
function place(look: Look, x: number, base: number, door: { title: string; romaji: string; note: string; room: string }, greyArea?: number) {
  const usual = building(look), tall = look.style === "city" ? 28 + (look.floors ?? 1) * 14 : 28;
  const img = facade(usual, door.room, tall) ?? usual;
  const t = add(img, x, base, { w: look.wide - 10, h: 28 }, true);
  t.sign = { text: look.sign, dy: img.height - (look.style === "city" ? 28 + (look.floors ?? 1) * 14 : 28) - 10, size: Math.min(11, (boardWidth(look) - 4) / look.sign.length) };
  t.room = door.room;
  t.city = look.style === "city";
  if (greyArea !== undefined) { t.area = greyArea; t.grey = faded(img); }
  const dx = x + look.wide / 2 - 23;
  doors.push({ x: dx, y: base, ja: look.sign, ...door });
  lights.push([dx, base - 8, 30], [x - look.wide / 2 + 27, base - 12, 22]);
  return t;
}

const PALETTES: [string, string, string, string, string][] = [
  [CREAM, "#9B5A3C", "#5A2F20", "#B8744F", DARK_WISTERIA],
  ["#F3DCC0", "#F5B85A", "#A9702C", "#FFD98A", DARK_CORAL],
  [WOOD, "#75645C", "#43332D", "#93817A", BLUE],
  ["#FFF0E0", "#AE98DC", "#654F9C", "#C9B6EF", DARK_CORAL],
  ["#FFE6EC", "#D9553A", "#8F2F20", "#FF7F5C", DARK_WISTERIA],
  ["#E4ECFA", "#4F7BD9", "#2F4E9C", "#7FA3F0", DARK_CORAL],
];
const look = (i: number, style: Style, sign: string, wide = 72, floors?: number): Look => {
  const [wall, roof, shade, light, noren] = PALETTES[i % PALETTES.length];
  return { style, wall, roof, shade, light, noren, sign, wide, floors };
};

const post = () => make(20, 22, (_, r) => { r(8, 10, 4, 12, INK); r(9, 10, 2, 11, WOOD); r(0, 1, 20, 11, INK); r(1, 2, 18, 9, GOLD); r(3, 4, 14, 1, DARK_WOOD); r(3, 7, 10, 1, DARK_WOOD); });

/** The houses of one row, each moved along only as far as it takes to stand clear of its neighbour and of the ways north and south. */
function row(wanted: number[], widths: number[]) {
  let last = -Infinity;
  return wanted.map((x, i) => {
    const w = widths[i];
    let left = Math.max(x - w / 2, last + 6);
    for (const way of [420, 1140, 1622]) {
      if (left + w <= way - 18 || left >= way + 18) continue;
      left = way - 18 - w >= Math.max(last + 6, x - w / 2 - 36) ? way - 18 - w : way + 18;
    }
    last = left + w;
    return left + w / 2;
  });
}
function buildMap() {
  // Hiragana Street and Katakana City: two rows each.
  const eight = Array<number>(8).fill(72), seven = eight.slice(1);
  const hira = [...row(eight.map((_, i) => 70 + i * 92), eight), ...row(seven.map((_, i) => 116 + i * 92), seven)];
  const kata = [...row(eight.map((_, i) => 1256 + i * 92), eight), ...row(seven.map((_, i) => 1302 + i * 92), seven)];
  STREETS.street.forEach((shop, i) => lessonHouse(shop.id, place(look(i, "tiled", shop.sign), hira[i], i < 8 ? 610 : 790,
    { room: shop.id, title: shop.place, romaji: shop.romaji, note: `It means ${shop.meaning}.` }, shop.sign === "かき" ? 1 : undefined)));
  STREETS.katakana.forEach((shop, i) => lessonHouse(shop.id, place(look(i + 3, "city", shop.sign, 72, 1 + ((i * 5) % 3)), kata[i], i < 8 ? 610 : 800,
    { room: shop.id, title: shop.place, romaji: shop.romaji, note: `It means ${shop.meaning}.` }, shop.sign === "アイス" ? 2 : undefined)));
  const nine = Array<number>(9).fill(80);
  const kanji = [...row(nine.map((_, i) => 56 + i * 98), nine), ...row(nine.map((_, i) => 105 + i * 98), nine)];
  STREETS.kanji.forEach((shop, i) => lessonHouse(shop.id, place(look(i + 1, "old", shop.sign, 80), kanji[i], i < 9 ? 170 : 350,
    { room: shop.id === "school" ? "old-school" : shop.id, title: shop.place, romaji: shop.romaji, note: `${shop.reading} means ${shop.meaning}.` }, shop.sign === "山" ? 3 : undefined)));
  // Shop Town and the seaside places.
  const townPlaces = PLACES.filter((p) => p.area === "town"), wideOf = townPlaces.map((p) => (p.sign.length > 4 ? 100 : 84));
  const inTown = row(townPlaces.map((_, i) => 80 + i * 128), wideOf);
  townPlaces.forEach((p, i) => {
    const [wall, roof] = p.walls;
    place({ ...look(i + 2, "shop", p.sign, wideOf[i]), wall, noren: PALETTES[(i + 4) % 6][4], roof: i % 2 ? roof : PALETTES[i % 6][1] }, inTown[i], 970,
      { room: p.id, title: `The ${p.meaning}`, romaji: p.romaji, note: p.detail }, p.sign === "パンや" ? 5 : undefined);
  });
  const shore = PLACES.filter((p) => p.area === "seaside"), atShore = row(shore.map((_, i) => [130, 270, 430, 590, 760][i] ?? 760 + (i - 4) * 150), shore.map(() => 92));
  shore.forEach((p, i) => {
    place({ ...look(i + 1, p.id === "shrine" || p.id === "onsen" ? "old" : "hut", p.sign, 92), wall: p.walls[0] }, atShore[i], 1130,
      { room: p.id, title: `The ${p.meaning}`, romaji: p.romaji, note: p.detail }, p.id === "beach" ? 6 : undefined);
  });
  // The station, and the park's tea house.
  place({ ...look(4, "tiled", "えき", 150), wall: CREAM }, 985, 610, { room: "station-square", title: "The station", romaji: "eki", note: "Trains leave from here." }, 0);
  place({ ...look(0, "old", "ちゃや", 90), wall: "#FFF6E6" }, 1840, 190, { room: "teahouse", title: "The tea house", romaji: "chaya", note: "Tea under the blossoms." });
  place({ ...look(3, "tiled", "たま"), wall: CREAM }, 786, 790, { room: "tama-home", title: "Tama's house", romaji: "Tama no ie", note: "Your own house." });
  // A small station for each other stop of the train.
  for (const [stop, x, base] of STATIONS) place({ ...look(5, "hut", "えき", 80), wall: CREAM }, x, base, { room: `station-${stop}`, title: "The station", romaji: "eki", note: "Trains leave from here." });

  const kinds: TreeKind[] = ["blossom", "maple", "ginkgo", "wisteria"];
  const trunk = (kind: TreeKind, x: number, y: number) => add(art(tree(kind)), x, y, { w: 8, h: 5 }, true);
  // The park is thick with blossom, but the paths stay clear.
  const n = rand(11);
  for (let i = 0; i < 130; i++) {
    const x = 950 + n() * 1030, y = 50 + n() * 380;
    if (inPond(x, y, 24) || onPath(x, y, 16) || (x > 1780 && y < 232)) continue;
    trunk(n() > 0.3 ? "blossom" : kinds[i % 4], x, y);
  }
  // Trees along the edges of the other areas.
  for (let x = 24; x < OLD; x += 58) { if (!onPath(x, 440, 18)) trunk(kinds[(x / 58 | 0) % 4], x, 444); }
  for (let x = 30; x < OLD; x += 74) { if (!onPath(x, 868, 18)) trunk(kinds[(x / 74 | 0) % 4], x, 872); }
  for (let y = 540; y < 860; y += 80) for (const x of [806, 1196]) if (!onPath(x, y, 18)) trunk("ginkgo", x, y);
  for (let x = 1230; x < 1990; x += 62) if (!onPath(x, 1010, 40)) trunk(x % 124 ? "maple" : "wisteria", x, 930 + (x % 3) * 20);
  for (let x = 900; x < 1990; x += 90) if (!onPath(x, 1110, 30)) add(art(pine()), x, 1104 + (x % 4) * 6, { w: 8, h: 5 }, true);

  const lamp = art(streetLamp()), lantern = art(stoneLantern());
  for (const x of [140, 326, 510, 694, 880]) for (const y of [186, 366]) { add(lantern, x, y, { w: 8, h: 4 }); low.add(blocks[blocks.length - 1]); lights.push([x, y - 9, 30]); }
  for (let x = 162; x < 2000; x += 184) for (const y of [626, 806, 986]) if (!onPath(x, y, 24)) { add(lamp, x, y, { w: 6, h: 4 }); lights.push([x, y - 26, 46]); }
  for (const [x, y] of VENDING) { add(art(vending()), x, y, { w: 16, h: 9 }); lights.push([x, y - 14, 24]); }
  for (const [x, y] of POSTBOXES) add(art(postbox()), x, y, { w: 10, h: 6 });

  // The park: a gate, a pagoda, benches.
  add(art(torii()), 1080, 140, undefined, true);
  blocks.push([1061, 135, 1069, 140], [1091, 135, 1099, 140]);
  add(art(pagoda()), 1700, 150, { w: 22, h: 10 }, true);
  const bench = make(28, 14, (_, r) => { r(1, 2, 26, 5, INK); r(2, 3, 24, 3, WOOD); r(1, 7, 26, 3, INK); r(2, 7, 24, 2, DARK_WOOD); r(3, 9, 3, 5, INK); r(22, 9, 3, 5, INK); });
  for (const [x, y] of BENCHES) { add(bench, x, y, { w: 28, h: 7 }); low.add(blocks[blocks.length - 1]); }

  // The fountain in the square.
  const fountain = make(72, 56, (g, r) => {
    const oval = (x: number, y: number, rx: number, ry: number, c: string) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
    oval(36, 40, 35, 16, INK); oval(36, 39, 33, 14, STONE); oval(36, 38, 27, 10, BLUE); oval(36, 36, 17, 6, LIGHT_BLUE);
    r(31, 14, 10, 24, INK); r(32, 15, 8, 22, STONE); oval(36, 15, 12, 5, INK); oval(36, 14, 10, 4, LIGHT_BLUE);
    for (const [x, y] of [[35, 2], [28, 8], [43, 8], [22, 20], [49, 20]]) r(x, y, 2, 6, WHITE);
  });
  add(fountain, 985, 752, { w: 66, h: 26 });

  // Market stalls east of the shops.
  [1400, 1460, 1540, 1690, 1770, 1850].forEach((x, i) => {
    const [, roof, , light] = PALETTES[i % 6];
    const stall = make(48, 42, (_, r) => {
      r(3, 12, 3, 30, INK); r(42, 12, 3, 30, INK); r(1, 1, 46, 14, INK);
      for (let k = 0; k < 44; k += 8) { r(2 + k, 2, 4, 12, roof); r(6 + k, 2, 4, 12, CREAM); }
      r(2, 2, 44, 2, light); r(1, 26, 46, 12, INK); r(2, 27, 44, 10, WOOD); r(2, 33, 44, 4, DARK_WOOD);
      for (let k = 0; k < 8; k++) { r(5 + k * 5, 23, 4, 4, [CORAL, GOLD, WISTERIA, PINK][(k + i) % 4]); }
    });
    add(stall, x, 988, { w: 46, h: 14 }, true);
  });

  // Beach: parasols, boats on the sea, the lighthouse at the end of the pier.
  for (const x of [880, 980, 1110, 1260, 1330]) add(art(parasol()), x, 1180, { w: 6, h: 4 }, true);
  for (const [x, y] of [[300, 1270], [820, 1290], [1180, 1256], [1780, 1280]]) add(art(sail()), x, y).flat = true;
  const lighthouse = make(34, 90, (_, r) => {
    r(10, 2, 14, 6, INK); r(8, 8, 18, 14, INK); r(10, 10, 14, 10, GOLD); r(13, 12, 8, 6, WHITE); r(6, 22, 22, 4, INK);
    for (let y = 26; y < 88; y++) { const grow = Math.floor((y - 26) / 10); r(9 - grow, y, 16 + grow * 2, 1, INK); r(10 - grow, y, 14 + grow * 2, 1, Math.floor((y - 26) / 12) % 2 ? RED : WHITE); }
    r(13, 74, 8, 16, INK); r(14, 75, 6, 15, DARK_WOOD);
  });
  add(lighthouse, 1560, 1284, { w: 26, h: 12 }, true);
  lights.push([1560, 1208, 80]);

  for (const a of EXTRA) {
    a.build({
      add(img, x, base, block, fade, flat) { const t = add(img, x, base, block && { w: block[0], h: block[1] }, fade); t.flat = flat; },
      block: (x0, y0, x1, y1) => void blocks.push([x0, y0, x1, y1]),
      house: (look_, x, base, door) => void place(look_, x, base, door),
      door(x, y, ja, door) { doors.push({ x, y, ja, ...door }); },
      tree: trunk,
      person: (look_, name, x, y, lines, walk) => void people.push(person(look_, name, x, y, lines, walk)),
      light: (x, y, r) => void lights.push([x, y, r]),
      folk(who) {
        const p: Person = { look: "tourist", name: who.name, x: who.x, y: who.y, lines: who.lines, said: 0, walk: who.walk, way: 1, img: who.draw() };
        this.voiced(who);
        people.push(p);
      },
      voiced(who) {
        who.lines.forEach((line, i) => recorded.set(`${who.name}|${line[0]}`, `${__VOICES__}/${who.id}/${i}.mp3`));
        (a.folkList ??= []).push(who);
      },
      sign(x, y, ja, note) { add(post(), x, y, { w: 6, h: 4 }); doors.push({ x, y, title: "Signpost", ja, romaji: "", note }); },
    });
  }
  // Those the side quests send her to, with their voices from the street.
  for (const q of questPeople) people.push(person(...q));
  for (const [key, file] of questVoices) recorded.set(key, file);
  for (const { who, ja, file } of storyVoices) recorded.set(`${who}|${ja}`, `${__VOICES__}/${file}`);
  // Signposts that name each place.
  AREAS.forEach((a, i) => {
    const [x, y] = [[1030, 660], [350, 660], [1540, 660], [380, 218], [1050, 250], [380, 1016], [1040, 1178]][i];
    add(post(), x, y, { w: 6, h: 4 });
    doors.push({ x, y, title: "Signpost", ja: a.ja, romaji: "", note: a.name });
  });
}

const STATIONS: [StopId, number, number][] = [["old", 896, 418], ["city", 1262, 930], ["town", 120, 930], ["sea", 1384, 1130]];
/** Where Tama stands after getting off. */
const STOPPED: Record<StopId, [number, number]> = { square: [1000, 634], old: [900, 440], city: [1280, 950], town: [137, 950], sea: [1400, 1150] };

/* ── The ground, drawn once ── */
const rand = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/** The three ways north and south, and the roads across. */
const WAYS = [420, 1140, 1622];
const ROADS: [number, number, number, number][] = [
  [0, 190, 930, 36], [0, 370, 930, 36], [930, 236, 2870, 22], [1780, 196, 180, 22],
  [0, 630, 2000, 36], [0, 810, 2000, 36], [0, 990, 3800, 36], [0, 1150, 1500, 24],
  // East: one road down the middle of each column of newer areas.
  [2286, 236, 28, 790], [2886, 236, 28, 790], [3486, 236, 28, 790],
  // The other regions: the same two roads across, and one down each column.
  ...REGIONS.slice(1).flatMap((r): [number, number, number, number][] => [[r.x, 236, r.wide, 22], [r.x, 990, r.wide, 36], [r.x + 286, 236, 28, 790], ...(r.wide > 600 ? [[r.x + 886, 236, 28, 790] as [number, number, number, number]] : [])]),
  ...WAYS.map((x): [number, number, number, number] => [x - 14, 190, 28, 984]),
];
const onPath = (x: number, y: number, by: number) => ROADS.some((road) => onLane(road, x, y, by));
const POND = { x: 1420, y: 150, rx: 150, ry: 64 };
const inPond = (x: number, y: number, by = 0) => ((x - POND.x) / (POND.rx + by)) ** 2 + ((y - POND.y) / (POND.ry + by)) ** 2 < 1;
const RIVER = { top: 450, bottom: 484 };
const PIER = { x: 1548, w: 40, end: 1290 };
// Past a row of houses the ways north and south run straight, between the walls.
for (const way of [420, 1140, 1622]) for (const base of [170, 350, 610, 790, 970, 1130]) calmWays([way - 16, base - 96, 32, 110]);
// The ways meet the river's bridges dead on, and the tarred streets only curve a little.
calmWays([0, RIVER.top - 14, OLD, RIVER.bottom - RIVER.top + 28]);
calmWays([1215, 600, 785, 260], 0.4);

/** A short way from each door down to the road in front of it. */
function doorSteps(from: number, to: number): [number, number, number, number][] {
  return doors.filter((d) => d.title !== "Signpost" && d.x >= from && d.x < to).map((d) => {
    const road = ROADS.find(([x, y, w, h]) => w > h && d.x >= x && d.x < x + w && y >= d.y && y < d.y + 60);
    return [d.x - 8, d.y, 16, road ? Math.round(road[1] + road[3] / 2 + wander(road, d.x).off) - d.y : 22];
  });
}
/** The city's streets are tarred, with their lines and crossings. */
const TARRED = { edge: "#8D70D6", base: "#6A5E86", light: "#7A6E96", dark: "#5D5278" };

const grounds: { x: number; wide: number; img: HTMLCanvasElement }[] = [];
function paint() {
  // The first region, painted as one picture.
  const W = REGIONS[0].wide;
  // Anything as big as a market stall is something no way may run under (strings of lanterns hang over it).
  for (const t of things) {
    const k = Number(t.img.dataset.scale ?? 1), w = t.img.width / k, h = t.img.height / k;
    if (!t.flat && w >= 44 && h >= 40 && !(w > 150 && h < 60)) keepClear([Math.round(t.x - w / 2), Math.round(t.base - h), Math.round(w), Math.round(h)]);
  }
  grounds.push({ x: 0, wide: W, img: make(W, H, (g, r) => {
    const n = rand(7);
    r(0, 0, W, H, "#C6B0F8");
    for (let i = 0; i < 9000; i++) { const x = n() * W | 0, y = n() * H | 0, c = n(); r(x, y, 2, 1, c > 0.5 ? "#B79CF2" : "#D6C6FB"); if (c > 0.93) { r(x, y - 2, 1, 3, "#8D70D6"); r(x + 2, y - 1, 1, 2, "#8D70D6"); } }
    for (let i = 0; i < 1500; i++) { const x = n() * W | 0, y = n() * (i % 3 ? 440 : H) | 0; r(x, y, 2, 2, n() > 0.5 ? PINK : "#FFE0D2"); }
    // The city stands on grey paving, the square on cream.
    r(1215, 500, 785, 355, "#D9D0E8");
    for (let y = 500; y < 855; y += 16) r(1215, y, 785, 1, "#C9BEDD");
    for (let x = 1215; x < 2000; x += 16) r(x, 500, 1, 355, "#C9BEDD");
    r(824, 612, 340, 190, "#F0E6DE");
    for (let y = 612; y < 802; y += 12) for (let x = 824 + ((y / 12) % 2) * 6; x < 1158; x += 24) r(x, y, 12, 12, "#E4D5CA");
    // Sand and sea.
    r(0, 1064, OLD, SEA - 1064, "#FFE3B8");
    for (let i = 0; i < 2200; i++) r(n() * OLD | 0, 1064 + (n() * (SEA - 1066) | 0), 2, 1, n() > 0.5 ? "#F2CB98" : "#FFF3DC");
    r(0, SEA, OLD, H - SEA, "#4F7BD9"); r(0, SEA, OLD, 4, WHITE); r(0, SEA + 4, OLD, 3, "#9DB9F2"); r(0, 1260, OLD, 60, "#3D5FB0");

    for (const a of EXTRA) if (a.box[0] < W) a.paint(g, r);
    // Flower beds in the open ground.
    for (let i = 0; i < 520; i++) {
      const x = n() * OLD | 0, y = 40 + (n() * 1010 | 0);
      if (onPath(x, y, 14) || inPond(x, y, 14) || (x > 1200 && y > 490 && y < 860) || (x > 810 && x < 1180 && y > 495 && y < 810) || (y > RIVER.top - 14 && y < RIVER.bottom + 8)) continue;
      const petal = [PINK, WHITE, "#FFB938", CORAL, "#4F7BD9"][i % 5];
      for (const [dx, dy] of [[0, 0], [7, 3], [-6, 4], [2, 8]]) { r(x + dx, y + dy + 2, 1, 3, "#8D70D6"); r(x + dx - 1, y + dy, 3, 3, petal); r(x + dx, y + dy + 1, 1, 1, "#4B2A20"); }
    }
    lanes(r, [...ROADS.filter((road) => road[0] < W), ...doorSteps(0, W)]);
    // Asphalt and crossings in the city.
    for (const y of [630, 810]) {
      const street: [number, number, number, number] = [1215, y, 785, 36], drift = (x: number) => Math.round(wander(street, x).off);
      lanes(r, [street], TARRED);
      for (let x = 1225; x < 1980; x += 24) r(x, y + 17 + drift(x + 6), 12, 2, CREAM);
      for (const x of [1330, 1760]) for (let k = 0; k < 34; k += 7) r(x, y + 2 + k + drift(x + 15), 30, 4, WHITE);
    }
    // The pond.
    const oval = (rx: number, ry: number, c: string) => { g.fillStyle = c; g.beginPath(); g.ellipse(POND.x, POND.y, rx, ry, 0, 0, 7); g.fill(); };
    oval(POND.rx + 6, POND.ry + 6, "#8D70D6"); oval(POND.rx + 2, POND.ry + 2, STONE); oval(POND.rx - 3, POND.ry - 3, "#4F7BD9"); oval(POND.rx - 30, POND.ry - 22, "#3D5FB0");
    for (let i = 0; i < 26; i++) { const x = POND.x + (n() - 0.5) * 220, y = POND.y + (n() - 0.5) * 80; r(x, y, 5, 3, i % 3 ? PINK : CORAL); }
    // The river and its bridges.
    r(0, RIVER.top - 5, OLD, 5, "#7A4B3A"); r(0, RIVER.top, OLD, RIVER.bottom - RIVER.top, "#4F7BD9"); r(0, RIVER.top, OLD, 6, "#3D5FB0"); r(0, RIVER.bottom, OLD, 4, "#8D70D6");
    const planks = (x: number, y: number, w: number, h: number) => {
      r(x, y, w, h, DARK_WOOD);
      for (let at = y; at < y + h - 4; at += 6) { r(x + 3, at, w - 6, 5, WOOD); r(x + 3, at, w - 6, 1, "#D9A875"); }
      r(x, y, 3, h, RED); r(x + w - 3, y, 3, h, RED);
    };
    for (const x of WAYS) planks(x - 18, RIVER.top - 8, 36, RIVER.bottom - RIVER.top + 14);
    planks(PIER.x, SEA - 26, PIER.w, PIER.end - SEA + 26);
    r(PIER.x - 22, PIER.end - 26, PIER.w + 44, 30, DARK_WOOD); r(PIER.x - 19, PIER.end - 23, PIER.w + 38, 24, WOOD);
    // Railway behind the station.
    r(824, 500, 290, 24, "#857A80");
    for (let x = 828; x < 1112; x += 10) r(x, 502, 4, 20, DARK_WOOD);
    r(824, 506, 290, 2, INK); r(824, 516, 290, 2, INK);
  }) });
  // Every other region is painted by its own areas, with the same roads.
  for (const region of REGIONS.slice(1)) {
    // Painted when Tama first flies there: a phone need not hold four countries to start in one.
    let done: HTMLCanvasElement | undefined;
    const paintIt = () => make(region.wide, H, (g, r) => {
      const n = rand(region.x);
      g.translate(-region.x, 0);
      r(region.x, 0, region.wide, H, "#C6B0F8");
      for (const a of EXTRA) if (regionAt(a.box[0]) === REGIONS.indexOf(region)) a.paint(g, r);
      lanes(r, [...ROADS.filter(([x]) => x >= region.x && x < region.x + region.wide), ...doorSteps(region.x, region.x + region.wide)]);
    });
    grounds.push({ x: region.x, wide: region.wide, get img() { return (done ??= paintIt()); } });
    // No walking from one region into the next.
    blocks.push([region.x - 6, 0, region.x + 6, H]);
  }
  // Water, and the edges of the world, cannot be walked on.
  let from = 0;
  for (const x of WAYS) { blocks.push([from, RIVER.top, x - 15, RIVER.bottom]); from = x + 15; }
  blocks.push([from, RIVER.top, OLD, RIVER.bottom]);
  blocks.push([0, SEA + 6, PIER.x + 2, H], [PIER.x + PIER.w - 2, SEA + 6, OLD, PIER.end - 26], [PIER.x + PIER.w + 20, PIER.end - 26, OLD, H], [0, PIER.end - 4, OLD, H]);
}

/* ── People ── */
type Line = [string, string, string];
interface Person { look: LookId; name: string; x: number; y: number; lines: Line[]; said: number; walk?: [number, number]; way: 1 | -1; img: HTMLCanvasElement; act?: () => void; /** Has the street's longer talks too. */ chats?: boolean }
const person = (look: LookId, name: string, x: number, y: number, lines: Line[], walk?: [number, number]): Person => ({ look, name, x, y, lines, said: 0, walk, way: 1, img: art(personArt(look)) });
const people: Person[] = [
  person("granny", "Granny", 122, 624, [["あら、こんにちは。", "Ara, konnichiwa.", "Oh, hello."], ["きょうは いい おてんきねえ。", "Kyou wa ii otenki nee.", "Lovely weather today, isn't it."], ["おげんきですか。", "Ogenki desu ka.", "Are you well?"], ["きを つけてね。", "Ki o tsukete ne.", "Take care."]]),
  person("florist", "Flower seller", 530, 624, [["はなは いかがですか。", "Hana wa ikaga desu ka.", "Would you like some flowers?"], ["きょうは ばらが やすいですよ。", "Kyou wa bara ga yasui desu yo.", "Roses are cheap today."], ["ひとつ どうぞ。", "Hitotsu douzo.", "Please, have one."]]),
  person("yui", "Yui", 300, 652, [["あ、ねこだ！ めっちゃ かわいい！", "A, neko da! Meccha kawaii!", "Oh, a cat! Super cute!"], ["なまえは なあに？", "Namae wa naani?", "What's your name?"], ["また あそぼうね。", "Mata asobou ne.", "Let's play again."]], [80, 760]),
  person("stationWorker", "Station worker", 1075, 626, [["でんしゃが きます。", "Densha ga kimasu.", "A train is coming."], ["きいろい せんの うちがわで おまちください。", "Kiiroi sen no uchigawa de omachi kudasai.", "Please wait behind the yellow line."], ["きっぷは こちらです。", "Kippu wa kochira desu.", "Tickets are this way."]]),
  person("tanaka", "Mr Tanaka", 920, 690, [["えきですか？ すぐ そこですよ。", "Eki desu ka? Sugu soko desu yo.", "The station? It's right there."], ["これから かいしゃです。", "Kore kara kaisha desu.", "I'm off to the office now."], ["でんしゃは こみますね。", "Densha wa komimasu ne.", "The trains get crowded, don't they?"]]),
  person("sam", "Sam", 1100, 790, [["この ふんすい、きれいだよね。", "Kono funsui, kirei da yo ne.", "This fountain's pretty, huh?"], ["わたしは がくせいです。", "Watashi wa gakusei desu.", "I am a student."], ["にほんごを べんきょうしています。", "Nihongo o benkyou shite imasu.", "I am studying Japanese."]], [850, 1120]),
  person("tourist", "Tourist", 1290, 626, [["いやあ、にぎやかですねえ。", "Iyaa, nigiyaka desu nee.", "Wow, it sure is lively."], ["すみません、えきは どこですか。", "Sumimasen, eki wa doko desu ka.", "Excuse me, where is the station?"], ["しゃしんを とっても いいですか。", "Shashin o tottemo ii desu ka.", "May I take a photo?"]]),
  person("singer", "Singer", 1700, 828, [["うたを ききますか。", "Uta o kikimasu ka.", "Will you listen to a song?"], ["おんがくは すきですか。", "Ongaku wa suki desu ka.", "Do you like music?"], ["きいてくれて ありがとう。", "Kiite kurete arigatou.", "Thank you for listening."]]),
  person("runner", "Runner", 1500, 652, [["おはようございまーす！", "Ohayou gozaimaasu!", "Good morning!"], ["まいあさ はしっています。", "Maiasa hashitte imasu.", "I run every morning."], ["いっしょに はしりますか。", "Issho ni hashirimasu ka.", "Will you run with me?"]], [1240, 1960]),
  person("monk", "Monk", 250, 212, [["ここは しずかで いいですよ。", "Koko wa shizuka de ii desu yo.", "It's nice and quiet here."], ["ゆっくり どうぞ。", "Yukkuri douzo.", "Please take your time."], ["あさの かねは ろくじです。", "Asa no kane wa rokuji desu.", "The morning bell is at six."]]),
  person("samurai", "Samurai", 700, 388, [["この まちは ふるいんですよ。", "Kono machi wa furuin desu yo.", "This town is old, you know."], ["わたしの かたなは ほんものでは ありません。", "Watashi no katana wa honmono dewa arimasen.", "My sword is not a real one."], ["この まちが だいすきです。", "Kono machi ga daisuki desu.", "I love this town."]]),
  person("painter", "Painter", 1250, 232, [["さくら、きれいですねえ。", "Sakura, kirei desu nee.", "The cherry blossoms are so pretty."], ["いま えを かいています。", "Ima e o kaite imasu.", "I am painting a picture now."], ["ピンクの えのぐが たりません。", "Pinku no enogu ga tarimasen.", "I don't have enough pink paint."]]),
  person("ken", "Ken", 1420, 248, [["いっしょに あるかない？", "Issho ni arukanai?", "Want to walk with me?"], ["こうえんは ひろいですね。", "Kouen wa hiroi desu ne.", "The park is big, isn't it?"], ["ベンチで やすみませんか。", "Benchi de yasumimasen ka.", "Shall we rest on the bench?"]], [1180, 1760]),
  person("postman", "Postman", 560, 1012, [["あ、てがみ きてますよ。", "A, tegami kitemasu yo.", "Oh, you've got a letter."], ["ゆうびんきょくは あそこです。", "Yuubinkyoku wa asoko desu.", "The post office is over there."], ["きょうも いそがしいです。", "Kyou mo isogashii desu.", "I'm busy today too."]], [100, 1100]),
  person("chef", "Chef", 1400, 1014, [["いらっしゃいませ。", "Irasshaimase.", "Welcome."], ["おすすめは ラーメンです。", "Osusume wa raamen desu.", "I recommend the ramen."], ["おなかが すきましたか。", "Onaka ga sukimashita ka.", "Are you hungry?"]]),
  person("fisher", "Fisher", 1568, 1262, [["きょうは ぜんぜん つれないなあ。", "Kyou wa zenzen tsurenai naa.", "Not catching a thing today."], ["きのうは たくさん つれました。", "Kinou wa takusan tsuremashita.", "I caught a lot yesterday."], ["しずかに してください。", "Shizuka ni shite kudasai.", "Please be quiet."]]),
  person("linh", "Linh", 930, 1166, [["うみ、ひろいですねえ。", "Umi, hiroi desu nee.", "The sea's so wide, isn't it."], ["わたしは ベトナムから きました。", "Watashi wa Betonamu kara kimashita.", "I came from Vietnam."], ["なみの おとが すきです。", "Nami no oto ga suki desu.", "I like the sound of the waves."]]),
  person("ryou", "Ryou", 620, 1168, [["いやー、きょうは あついね。", "Iyaa, kyou wa atsui ne.", "Phew, hot today, huh."], ["アイスが たべたいです。", "Aisu ga tabetai desu.", "I want to eat ice cream."], ["うみで およぎますか。", "Umi de oyogimasu ka.", "Will you swim in the sea?"]], [200, 1300]),
];
// Only these, the first townspeople: later ones share their looks but are other people.
for (const p of people) p.chats = hasTalks(p.look) || p.look === "fisher";

/** The other cats and the hidden letters, set up once the map stands. */
let cats: Cats;
let hidden: Letters;
/** A grey building gets its colours once a letter from its part of town is written. The station and the beach take any. */
let coloured: boolean[] = [];

/** Corners of the first streets that something can tuck into. */
const letterCorners = ([[985, 544], [346, 560], [1900, 540], [640, 110], [1700, 126], [1850, 940], [130, 1074]] as [number, number][]).map(([x, y]) => ({ x, y }));

/* ── Tama ── */
const me = { x: 1050, y: 720, face: "down" as "down" | "up" | "side", flip: 1, moved: 0, moving: false, target: null as null | { x: number; y: number }, air: 0, safe: { x: 1050, y: 720 } };
const JUMP_TIME = 0.5, JUMP_HIGH = 16;
/** Benches and stone lanterns: low enough to jump over. */
const low = new Set<[number, number, number, number]>();
/* ── Indoors ── */
let room: Room | null = null;
let roomId = "";
/** Where she was outside, to come back to. */
let outside = { x: 1050, y: 720 };
let floor: HTMLCanvasElement;
/** A pause, so that one press does not take her straight back through a door. */
let settled = 0;

function paintRoom(r: Room) {
  return make(r.w, r.h, (g, fill) => {
    fill(0, 0, r.w, r.h, r.floor[0]);
    for (let y = WALL; y < r.h; y += 16) for (let x = ((y - WALL) / 16) % 2 ? 16 : 0; x < r.w; x += 32) fill(x, y, 16, 16, r.floor[1]);
    fill(0, 0, r.w, WALL, r.wall);
    fill(0, WALL - 6, r.w, 6, DARK_WOOD); fill(0, WALL - 6, r.w, 1, INK); fill(0, WALL, r.w, 3, "rgba(42,28,24,.25)");
    fill(0, 0, r.w, 4, INK); fill(0, 0, 4, r.h, INK); fill(r.w - 4, 0, 4, r.h, INK);
    fill(0, r.h - 4, r.w, 4, INK);
    if (!r.shut) { fill(r.w / 2 - 18, r.h - 4, 36, 4, r.floor[0]); fill(r.w / 2 - 16, r.h - 14, 32, 10, "#7A4B3A"); fill(r.w / 2 - 14, r.h - 12, 28, 6, "#C08A5A"); }
  });
}
function show(id: string) {
  const make_ = id === "airport" ? airport(() => regionAt(outside.x), fly, (i) => !!story.blocked(REGIONS[i].id)) : ROOMS[id] ?? EXTRA.find((a) => a.rooms[id])?.rooms[id];
  if (!make_) return false;
  shut();
  closeMenu();
  $("toast").hidden = true;
  if (!room) outside = { x: me.x, y: me.y };
  roomId = id;
  cast.length = 0;
  room = make_(game);
  staff = [...cast];
  addChats(room, id);
  floor = paintRoom(room);
  fit();
  const at = room.start ?? { x: room.w / 2, y: room.h - 18 };
  Object.assign(me, { x: at.x, y: at.y, face: "up", target: null, air: 0, safe: { ...at } });
  settled = 0.4;
  wanted = null;
  keys.clear();
  game.chime("door");
  clearTimeout(bannerTimer);
  $("banner").hidden = true;
  $("where").textContent = room.name;
  $("where-ja").textContent = room.ja;
  story.entered(id);
  // A quest talking comes first: the room's own note would only muddle it.
  if (menuOpen()) $("toast").hidden = true;
  nextUp();
  houseButton();
  return true;
}
/** The person who runs a place can be talked with, from the nearest clear bit of floor. */
function addChats(r: Room, id: string) {
  const place_ = PLACES.find((p) => p.id === id);
  if (!place_) return;
  for (const who of [place_.host, place_.visitor]) {
    const p = r.people.find((p) => p.look === who);
    if (!who || !p || !hasTalks(who)) continue;
    const clear = (x: number, y: number) => !solidIndoors(r, x, y) && r.spots.every((s) => Math.hypot(s.x - x, s.y - y) > 18);
    let at: { x: number; y: number } | null = null;
    for (let d = 14; !at && d < 80; d += 4) for (const a of [90, 45, 135, 0, 180]) {
      const x = Math.round(p.x + Math.cos((a * Math.PI) / 180) * d), y = Math.round(p.y + Math.sin((a * Math.PI) / 180) * d);
      if (clear(x, y)) { at = { x, y }; break; }
    }
    const spot = at;
    if (spot) r.spots.push({ ...spot, label: "Chat", name: "おしゃべり", mark: p.y - 26, act: () => openTalk(game, who, TOWNSFOLK[who].name.replace(/^the /, "The ")) });
  }
}
/** Back to the street, by the door or at another station. */
function comeOut(to = outside) {
  shut();
  closeMenu();
  room = null;
  roomId = "";
  area = -1;
  fit();
  Object.assign(me, { x: to.x, y: to.y, face: "down", target: null, air: 0, safe: { ...to } });
  settled = 0.4;
  wanted = null;
  game.chime("door");
  houseButton();
}
/** Inside a lesson house: the lesson that brings its colours, or once it has them the story kept there. */
function houseButton() {
  const button = document.getElementById("house");
  if (!button) return;
  let inside: Record<string, [string, string]> = {};
  try { inside = JSON.parse(new URLSearchParams(location.hash.slice(1)).get("inside") ?? "{}"); } catch { /* No button, then. */ }
  const found = room ? inside[roomId === "old-school" ? "school" : roomId] : undefined;
  button.hidden = !found;
  if (!found) return;
  button.textContent = found[0];
  button.onclick = () => window.parent.postMessage({ type: "town25:open", path: found[1], from: roomId }, location.origin);
}
function leave() {
  if (!room || room.shut) return;
  if (room.leave && !room.leave()) {
    Object.assign(me, { x: room.w / 2, y: room.h - 20, target: null });
    keys.clear();
    settled = 0.6;
    return;
  }
  comeOut();
}
function solidIndoors(r: Room, x: number, y: number) {
  const door = !r.shut && Math.abs(x - r.w / 2) < 14;
  return x < 9 || x > r.w - 9 || y < WALL + 6 || y > r.h - (door ? 1 : 7)
    || r.things.some((t) => t.block && x + 4 > t.x - t.block[0] / 2 && x - 4 < t.x + t.block[0] / 2 && y > t.base - t.block[1] && y - 4 < t.base)
    || r.people.some((p) => Math.abs(p.x - x) < 9 && Math.abs(p.y - y) < 5);
}

/** The walls near a point. They are sorted into squares, since a walk or a route asks tens of thousands of times. */
const SQUARE = 64, ACROSS = Math.ceil(W / SQUARE) + 1, none: typeof blocks = [];
const squares: (typeof blocks)[] = [];
let sorted = 0;
function wallsAt(x: number, y: number) {
  // Walls are only ever added.
  for (; sorted < blocks.length; sorted++) {
    const block = blocks[sorted], [x0, y0, x1, y1] = block;
    for (let j = Math.floor(Math.max(0, y0) / SQUARE); j <= Math.floor((Math.min(H, y1) + 4) / SQUARE); j++)
      for (let i = Math.floor(Math.max(0, x0 - 4) / SQUARE); i <= Math.floor((Math.min(W, x1) + 4) / SQUARE); i++) (squares[j * ACROSS + i] ??= []).push(block);
  }
  return squares[Math.floor(y / SQUARE) * ACROSS + Math.floor(x / SQUARE)] ?? none;
}
/** Walls, water and the edges of the world, out of doors. */
const walled = (x: number, y: number) => x < 6 || x > W - 6 || y < 46 || y > H - 4 || wallsAt(x, y).some(([x0, y0, x1, y1]) => x + 4 > x0 && x - 4 < x1 && y > y0 && y - 4 < y1);
const solid = (x: number, y: number) => room ? solidIndoors(room, x, y) : x < 6 || x > W - 6 || y < 46 || y > H - 4
  || wallsAt(x, y).some((b) => !(me.air && low.has(b)) && ((x0, y0, x1, y1) => x + 4 > x0 && x - 4 < x1 && y > y0 && y - 4 < y1)(...b))
  || people.some((p) => !p.walk && Math.abs(p.x - x) < 9 && Math.abs(p.y - y) < 5);

/* ── Controls ── */
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = $<HTMLCanvasElement>("view");
// Nothing shows through the town, so the browser need not blend it with the page.
const screen = canvas.getContext("2d", { alpha: false })!;
const keys = new Set<string>();
const stick = { x: 0, y: 0 };
/** What the player chooses in Settings, kept in this browser. */
const CHOICES = { listening: ["Off", "On"], camera: ["Close", "Normal", "Far"], time: ["Auto", "Day", "Evening", "Night"], weather: ["Auto", "Clear"], romaji: ["On", "Off"], english: ["On", "Off"], petals: ["On", "Off"], story: ["My level", "Full help"], buttons: ["Normal", "Large"], stick: ["Left", "Right"] } as const;
const VOLUMES = ["music", "effects", "voice"] as const;
type Setting = keyof typeof CHOICES;
type Volume = (typeof VOLUMES)[number];
const USUAL: Record<Setting, string> = { listening: "Off", camera: "Normal", time: "Auto", weather: "Auto", romaji: "On", english: "On", petals: "On", story: "My level", buttons: "Normal", stick: "Left" };
const LOUD: Record<Volume, number> = { music: 30, effects: 60, voice: 100 };
const settings = { ...USUAL };
const volume = { ...LOUD };
const STORE = "niholearn-2.5d-settings";
try {
  const kept = JSON.parse(localStorage.getItem(STORE) ?? "{}");
  for (const k of Object.keys(CHOICES) as Setting[]) if ((CHOICES[k] as readonly string[]).includes(kept[k])) settings[k] = kept[k];
  for (const k of VOLUMES) if (typeof kept[k] === "number" && kept[k] >= 0 && kept[k] <= 100) volume[k] = kept[k];
} catch { /* A browser that keeps nothing starts as above. */ }
// Romaji and music are too: how loud is the town's own, whether there is any is the app's.
const app = appPref();
if (app.showRomaji !== undefined) settings.romaji = app.showRomaji ? "On" : "Off";
if (app.music === false) volume.music = 0;
else if (app.music && !volume.music) volume.music = LOUD.music;
// Listening mode is one setting for the whole app.
if (appPref().listening !== undefined) settings.listening = appPref().listening ? "On" : "Off";
/** How much help the story holds back for this learner, as the app says after the # of the address. */
const LEVEL = Number(new URLSearchParams(location.hash.slice(1)).get("level")) || 0;
const SPEED = 46, RUN = 100;
/** 0 day, 1 evening, 2 night. */
let time = 0;
/** Follows the clock and the made-up weather of the street (lib/street/sky.ts). */
let sky: Weather = "sunny";
function lookUp() {
  const now = skyOf(new Date());
  time = settings.time === "Auto" ? (now.time === "evening" ? 1 : now.time === "night" ? 2 : 0) : CHOICES.time.indexOf(settings.time as "Day") - 1;
  sky = settings.weather === "Auto" ? now.weather : "sunny";
}
const settingsOpen = () => !$("settings").hidden;
const menuOpen = () => !$("menu").hidden;
/** The map, Settings or a list is in front, so the town waits. */
const covered = () => mapOpen() || settingsOpen() || menuOpen() || padOpen() || writing();
let talking = false;
/** Canvas dots to a CSS pixel: see fit(). */
let ratio = 1;
let scale = 3, camX = 0, camY = 0;

type Near = { label: string; act: () => void; /** Where the marker hangs. */ x: number; y: number; name?: string; /** Indoors, the floor under the thing. */ floor?: number } | null;
let near: Near = null;
/** A quest means the first of that name on the map, not a namesake in another town. */
const firstOfName = (p: Person) => people.find((other) => other.name === p.name) === p;
const talkTo = (p: Person): Near => ({ label: "Talk", x: p.x, y: p.y - 30, act: p.act ?? (() => {
  // The boss can be greeted or argued with. What he has for a quest is one more thing to choose.
  if (p.look === "kuroda") return meetBoss(game, firstOfName(p) && story.waitsFor({ person: p.name }) ? () => void story.talk(p.name) : undefined);
  if (firstOfName(p) && story.talk(p.name)) return;
  const chatter = () => {
    const [ja, romaji, en] = p.lines[p.said++ % p.lines.length];
    say(p.name, ja, romaji, en, p.img);
    if (p.chats) { chat = p; $("more").textContent = p.look === "fisher" ? "Go fishing" : "Chat"; $("more").hidden = false; }
  };
  // Only the first of a look has a job: later ones are other people.
  if (people.find((other) => other.look === p.look) === p && jobTalk(game, p.look, p.name, chatter)) return;
  chatter();
}) });
const enter = (d: Door): Near => ({ label: d.title === "Signpost" ? "Read" : "Go in", x: d.x, y: d.y - (d.title === "Signpost" ? 26 : 24), act: () => {
  if (d.act) return d.act();
  if (d.room && show(d.room)) return;
  say(d.title, d.ja, d.romaji, d.note);
} });
let outdoor: Outdoor[] = [];
const atSpot = (o: Outdoor): Near => ({ label: "Use", x: o.x, y: o.y - 24, name: o.name, act: o.act });
const meet = (c: Cats["strays"][number]): Near => ({ label: "Talk", x: c.wx, y: c.wy - 22, name: c.name, act: () => { shut(); cats.hello(c.id); } });
const writeIt = (l: Hidden): Near => ({ label: "Write", x: l.x, y: l.roof ? l.roof.top - 2 : l.y - 22, act: () => { shut(); hidden.write(l); } });
const actSpot = (s: Spot): Near => ({ label: s.label, x: s.x, y: s.mark ?? s.y - 26, floor: s.y, name: s.name, act: () => { shut(); s.act(); } });
function lookAround(): Near {
  if (room) {
    let best: Spot | null = null, far = Infinity;
    for (const s of room.spots) {
      const away = Math.hypot(s.x - me.x, s.y - me.y);
      if (away <= (s.reach ?? 14) && away < far) { best = s; far = away; }
    }
    if (best) return actSpot(best);
    return !room.shut && me.y > room.h - 22 && Math.abs(me.x - room.w / 2) < 18 ? { label: "Leave", x: room.w / 2, y: room.h - 30, act: leave } : null;
  }
  const p = people.find((p) => Math.hypot(p.x - me.x, (p.y - me.y) * 1.3) < 24);
  if (p) return talkTo(p);
  const c = cats.about().find((c) => Math.hypot(c.wx - me.x, (c.wy - me.y) * 1.3) < 22);
  if (c) return meet(c);
  const l = hidden.near(me);
  if (l) return writeIt(l);
  const d = doors.find((d) => Math.abs(d.x - me.x) < 12 && me.y > d.y - 3 && me.y < d.y + 16);
  if (d) return enter(d);
  const o = outdoor.find((o) => Math.hypot(o.x - me.x, o.y - me.y) < 14);
  return o ? atSpot(o) : null;
}
/** What the mouse is over: a person, a door or a signpost. */
let mouse: { x: number; y: number } | null = null;
let wanted: { x: number; y: number } | null = null;
function under(x: number, y: number): (Near & { stand: { x: number; y: number } }) | null {
  if (room) {
    const s = room.spots.find((s) => Math.abs(s.x - x) < 12 && y > (s.mark ?? s.y - 26) - 6 && y < s.y + 4);
    return s ? { ...actSpot(s)!, stand: { x: s.x, y: s.y } } : null;
  }
  const p = people.find((p) => Math.abs(p.x - x) < 9 && y > p.y - 27 && y < p.y + 3);
  if (p) alive.hold(p);
  if (p) return { ...talkTo(p)!, stand: { x: p.x, y: p.y + 12 } };
  const c = cats.about().find((c) => Math.abs(c.wx - x) < 10 && y > c.wy - 18 && y < c.wy + 3);
  if (c) return { ...meet(c)!, stand: { x: c.wx, y: c.wy + 10 } };
  const l = hidden.under(x, y);
  if (l) return { ...writeIt(l)!, stand: { x: l.x, y: l.roof ? l.y : l.y + 8 } };
  const d = doors.find((d) => Math.abs(d.x - x) < 11 && y > d.y - 24 && y < d.y + 2);
  if (d) return { ...enter(d)!, stand: { x: d.x, y: d.y + 7 } };
  const o = outdoor.find((o) => Math.abs(o.x - x) < 11 && y > o.y - 26 && y < o.y + 4);
  return o ? { ...atSpot(o)!, stand: { x: o.x, y: o.y } } : null;
}
function say(who: string, ja: string, romaji: string, en: string, who_is?: HTMLCanvasElement) {
  const help = [romaji && settings.romaji === "On" ? romaji : "", !romaji || settings.english === "On" ? en : ""];
  // A list in front would cover the speech box, so the line goes to the head of the list.
  if (menuOpen()) {
    speech(who, [ja, ...help].filter(Boolean).join("\n"));
    filled("menu");
    $("menu").querySelector(".sheet")!.scrollTop = 0;
    return speak(ja, who);
  }
  justSaid = { text: [who + ": " + ja, ...help].filter(Boolean).join("\n"), at: performance.now() };
  if (who_is) faces.set(who, who_is);
  portrait("face", who_is ?? faceOf(who));
  $("who").textContent = who;
  if (romaji) glossed($("ja"), ja); else $("ja").textContent = ja;
  $("romaji").textContent = romaji;
  $("en").textContent = en;
  const local = dialectNote(ja, settings.english === "On");
  $("dialect").textContent = local;
  $("dialect").hidden = !local;
  // What the learner may switch off is the help under a Japanese line, never a message from the game.
  $("talk").classList.toggle("line", romaji !== "");
  $("talk").classList.remove("welcome");
  $("talk").hidden = false;
  filled("talk");
  talking = true;
  chat = null;
  $("more").hidden = true;
  speak(ja, who);
}
/** Who the Chat button in the speech box goes to. */
let chat: Person | null = null;
function talkMore() {
  const p = chat;
  if (talking && $("talk").classList.contains("welcome")) return shut();
  if (!p || !talking) return;
  shut();
  if (p.look === "fisher") openFishing(game, p.name);
  else openTalk(game, p.look, p.name, true);
}
/** Recordings of the new characters, by who and what. Anything else is read by the device. */
const recorded = new Map<string, string>();
/** Where the recordings are: set by scripts/town25/build.mjs. */
declare const __VOICES__: string;
const voice = new Audio();
/** Lines of rooms, shops and streets (scripts/town25/room-voices.py): who and what → the recording. */
const inRooms = new Map(Object.entries(roomVoices as Record<string, string>).flatMap(([who, keys]) =>
  keys.split(" ").map((pair): [string, string] => { const [key, name] = pair.split(":"); return [key, `${who}/${name}.mp3`]; })));
/** A copy kept outside the app has one file for each person's room lines, too many to hold one by one (PACKS in build.mjs). */
declare const __PACKS__: boolean;
const packs = new Map<string, Promise<ArrayBuffer>>();
let packIndex: Promise<Record<string, Record<string, [number, number]>>> | undefined;
let said = 0;
const fetched = async (url: string) => {
  const got = await fetch(url);
  if (!got.ok) throw new Error(url);
  return got;
};
async function fromPack(line: string) {
  const [who, name] = line.split("/");
  packIndex ??= fetched(`${__VOICES__}/packs/index.json`).then((got) => got.json());
  const pack = packs.get(who) ?? fetched(`${__VOICES__}/packs/${who}.mp3`).then((got) => got.arrayBuffer());
  packs.set(who, pack);
  try {
    const [[from, length], bytes] = [(await packIndex)[who][name], await pack];
    return URL.createObjectURL(new Blob([bytes.slice(from, from + length)], { type: "audio/mpeg" }));
  } catch (error) {
    // Asked for again next time.
    packs.delete(who);
    packIndex = undefined;
    throw error;
  }
}
function play(file: string, text: string, rate: number) {
  if (voice.src.startsWith("blob:")) URL.revokeObjectURL(voice.src);
  voice.src = file;
  voice.volume = volume.voice / 100;
  voice.playbackRate = voice.defaultPlaybackRate = rate;
  voice.play().catch(() => deviceSpeak(text, rate));
}
/* ── Listening mode: what someone has just said is heard first and read afterwards ── */
let fresh = { box: "", at: 0 };
let unheard = { text: "", who: "" };
const reveal = () => document.querySelectorAll(".unseen").forEach((box) => box.classList.remove("unseen"));
/** A box has just been filled: its words show until they turn out to be said aloud. */
function filled(box: "talk" | "menu") {
  $(box).classList.remove("unseen");
  fresh = { box, at: performance.now() };
}
function keepBack(text: string, who: string, written: string) {
  const { box, at } = fresh;
  // Only a line said as it is written. A kanji read out in kana is a reading to learn, and stays.
  if (settings.listening !== "On" || !volume.voice || performance.now() - at > 100) return;
  if ($(box).hidden || $(box === "talk" ? "ja" : "menu-ja").textContent !== written) return;
  unheard = { text, who };
  $(box).classList.add("unseen");
}
/** `written` is the line on the screen, where the voice is given another spelling of it. */
function speak(text: string, who = "", slow = false, written = text) {
  const turn = ++said;
  keepBack(text, who, written);
  if (!volume.voice) return;
  voice.pause();
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  const room = inRooms.get(nameOfLine(spokenLine(`${who}|${text}`)));
  const own = recorded.get(`${who}|${text}`);
  const rate = slow ? 0.7 : 1;
  if (own) play(own, text, rate);
  else if (!room) deviceSpeak(text, rate);
  else if (!__PACKS__) play(`${__VOICES__}/r/${room}`, text, rate);
  // A line said after this one was asked for takes its place.
  else fromPack(room).then(
    (url) => (turn === said ? play(url, text, rate) : URL.revokeObjectURL(url)),
    () => turn === said && deviceSpeak(text, rate),
  );
}
function deviceSpeak(text: string, rate = 1) {
  // Words that cannot be heard are shown.
  if (!("speechSynthesis" in window)) return reveal();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ja-JP";
  u.rate = 0.85 * rate;
  u.onerror = (event) => event.error !== "interrupted" && event.error !== "canceled" && reveal();
  u.volume = volume.voice / 100;
  speechSynthesis.speak(u);
}
const shut = () => {
  // The talk box is not a dialog, so its own buttons hand the keyboard back here.
  if ($("talk").contains(document.activeElement)) $("view").focus({ preventScroll: true });
  $("talk").hidden = true;
  talking = false;
};
/** A train does not wait while a speech box is read: its doors come before closing the box. */
const doorsFirst = () => near?.label === "Board" || near?.label === "Get off";
const press = () => (talking && !doorsFirst() ? shut() : near?.act());
function jump() {
  if (me.air || covered()) return;
  shut();
  chime([330, 520], 0.07);
  me.air = 0.001;
}
let sprint = false;

/* ── Lists, money and the bag ── */
// Each account has its own: the app sends it to the account (components/street/town25-sync.ts).
const owner = new URLSearchParams(location.hash.slice(1)).get("owner");
const SAVE = owner ? `niholearn-2.5d-save-${owner}` : "niholearn-2.5d-save";
const save: Save = { yen: 3000, bag: {}, flags: {} };
try {
  const kept = JSON.parse(localStorage.getItem(SAVE) ?? "{}");
  if (Number.isFinite(kept.yen)) save.yen = kept.yen;
  if (kept.bag && typeof kept.bag === "object") save.bag = kept.bag;
  if (kept.flags && typeof kept.flags === "object") save.flags = kept.flags;
} catch { /* Starts afresh. */ }
const items: Record<string, Item> = {};
for (const good of Object.values(GOODS)) items[good.id] = { ja: good.word, romaji: good.romaji, en: good.meaning, icon: art(goodArt(good.id as GoodId)) };

function purse() {
  $("yen").textContent = `¥${save.yen.toLocaleString("en")}`;
  try { localStorage.setItem(SAVE, JSON.stringify(save)); } catch { /* It still holds until the page is closed. */ }
}
function closeMenu() {
  offerMic([], () => {});
  $("menu").hidden = true;
}
/** The microphone beside a list of replies (speaking.ts). The music is hushed while it listens. */
const offerMic = speaker($<HTMLButtonElement>("mic"), (note, calm) => {
  // News is in the usual ink; only trouble is in red.
  $("menu-status").classList.toggle("calm", !!calm);
  $("menu-status").textContent = note;
  $("menu-status").hidden = !note;
}, (on) => {
  if (on) {
    voice.pause();
    $<HTMLAudioElement>("theme").pause();
  } else music();
});
/** What was just said, kept in case a list opens on top of it at once. */
let justSaid = { text: "", at: -1000 };
/** Faces of those who have spoken, by name, and the people standing about in the room. */
const faces = new Map<string, HTMLCanvasElement>();
let staff: { img: HTMLCanvasElement; x: number; y: number }[] = [];
function faceOf(who: string) {
  if (!who || who === "タマ") return undefined;
  const known = faces.get(who) ?? people.find((p) => p.name === who)?.img;
  if (known || !room) return known;
  // Whoever is behind the counter nearest to Tama.
  const near = staff.map((a) => ({ a, far: Math.hypot(a.x - me.x, a.y - me.y) })).sort((x, y) => x.far - y.far)[0];
  return near && near.far < 90 ? near.a.img : undefined;
}
function portrait(id: string, img?: HTMLCanvasElement) {
  const face = $<HTMLCanvasElement>(id);
  face.hidden = !img;
  if (!img) return;
  const f = face.getContext("2d")!;
  f.clearRect(0, 0, 14, 14);
  f.drawImage(img, 0, 0, 14, 14, 0, 0, 14, 14);
}
/** Mostly kana and kanji, so it is somebody's line and not the help under one. */
const japanese = (text: string) => (text.match(/[\u3040-\u30ff\u4e00-\u9fff]/g)?.length ?? 0) > (text.match(/[A-Za-z]/g)?.length ?? 0);
/**
 * Lays a list out as a conversation: who, what they say, then the help under it. A list is given a title and a note,
 * where either of them may hold the line, so the line is looked for in both.
 */
const NERVE_LINE = /^(You) (■*□*)\s+(\S+) (■*□*)$/;
function nerve(found: RegExpExecArray | null) {
  const meter = $("menu-nerve");
  meter.hidden = !found;
  if (!found) return;
  const [, me_, mine, them, his] = found;
  meter.replaceChildren(...[[me_, mine], [them, his]].flatMap(([name, left], i) => {
    const bar = Object.assign(document.createElement("span"), { className: i ? "his" : "", role: "img", ariaLabel: `${name}: ${[...left].filter((c) => c === "■").length} of ${left.length}` });
    bar.append(...[...left].map((c) => Object.assign(document.createElement("i"), { className: c === "■" ? "on" : "" })));
    return [Object.assign(document.createElement("b"), { textContent: name }), bar];
  }));
}
function speech(title: string, said?: string) {
  const sentence = /[。？！]|(です|ます|ません|ましょう)(か|ね|よ)?$|ください$/.test(title);
  const lines = (said ?? "").split("\n").filter(Boolean);
  // How much nerve is left in an argument is drawn as two bars, not written out.
  const bars = lines.findIndex((line) => NERVE_LINE.test(line));
  nerve(bars < 0 ? null : NERVE_LINE.exec(lines.splice(bars, 1)[0]));
  let who = sentence ? "" : title, status = "", ja = sentence ? title : "";
  if (sentence) {
    if (lines[0] && (faces.has(lines[0]) || people.some((p) => p.name === lines[0]))) who = lines.shift()!;
  } else {
    const at = lines.findIndex(japanese);
    if (at >= 0 && at < 2) {
      const before = lines.splice(0, at);
      status = before.filter((line) => !line.endsWith(":")).join("\n");
      ja = lines.shift()!;
      // "Name: line" says who it is as well.
      const named = ja.match(/^([^:\u3002]{1,24}): (.+)$/);
      if (named) [, who, ja] = named;
    }
  }
  const romaji = settings.romaji === "On", english = settings.english === "On";
  // Under a line come its reading and its meaning, either of which may be switched off.
  const help = !ja ? lines : lines.flatMap((line, i) => {
    // A quest's question is not a translation, so Meaning leaves it.
    if (i > 1 || japanese(line) || /^(Question|Your turn):/.test(line)) return [line];
    // The reading stands under each word of the line, so below it only the meaning of the whole is left.
    const kept = words_.second(line, romaji && !japanese(ja), english);
    return kept ? [kept] : [];
  });
  const local = ja ? dialectNote(ja, english) : "";
  if (local) help.push(local);
  $("menu").classList.toggle("says", !!ja || !!faceOf(who));
  $("menu-title").textContent = who;
  portrait("menu-face", faceOf(who));
  $("menu-status").classList.remove("calm");
  $("menu-status").textContent = status;
  $("menu-status").hidden = !status;
  if (japanese(ja)) glossed($("menu-ja"), ja); else $("menu-ja").textContent = ja;
  $("menu-speech").hidden = !ja;
  $("menu-note").textContent = help.join("\n");
  $("menu-note").hidden = !help.length;
}
/** What kind of box a list is, so that each looks like what it is for. */
type Look25 = NonNullable<Parameters<Game["menu"]>[3]>;
/** A coin or a note in the hand. */
const isMoney = (row: Row) => /^a (coin|note)/.test(row.sub ?? "");
/** Money and price lists say what they are by their rows. */
function lookOf(rows: Row[]): Look25 | "" {
  if (rows.some(isMoney)) return "coins";
  return rows.filter((row) => row.end?.startsWith("¥")).length > rows.length / 2 ? "prices" : "";
}
/** What the speaker beside the line does, when the list has its own way of saying it again. */
let replay: (() => void) | null = null;
function menu(title: string, rows: Row[], said?: string, look?: Look25) {
  if (talking && performance.now() - justSaid.at < 50) said = [justSaid.text, said].filter(Boolean).join("\n");
  shut();
  keys.clear();
  me.target = null;
  speech(title, said);
  const kind = look ?? lookOf(rows);
  $("menu").dataset.look = kind;
  const list = $("menu-rows");
  // Choosing from a list that changes itself must not throw the keyboard back to the top.
  const at = [...list.children].indexOf(document.activeElement as Element);
  // Hearing it again is the speaker beside the line, and going on is its own button: neither is something to say.
  const again = !$("menu-speech").hidden ? rows.find((row) => row.sub?.includes("hear it again")) : undefined;
  replay = again ? again.pick : null;
  const onward = (row: Row) => (row.label === "つぎ" || row.label === "おわり") && /^(tsugi|owari)/.test(row.sub ?? "");
  list.replaceChildren(...rows.filter((row) => row !== again).map((row) => {
    const b = Object.assign(document.createElement("button"), { type: "button", className: onward(row) ? "px go" : "px", disabled: !!row.disabled });
    if (row.icon) {
      const c = make(row.icon.width, row.icon.height, (g) => g.drawImage(row.icon!, 0, 0));
      c.className = "pic";
      b.append(c);
    }
    const words = document.createElement("span");
    words.className = "words";
    if (row.kind) b.classList.add(row.kind);
    if (isMoney(row)) b.classList.add("money");
    const name = Object.assign(document.createElement("b"), { textContent: row.label });
    // The album shows a square for each letter of a set.
    if (kind === "album") name.replaceChildren(...row.label.split(" ").map((c) => Object.assign(document.createElement("i"), { textContent: c === "・" ? "" : c, className: c === "・" ? "" : "got" })));
    words.append(name);
    if (row.square) b.prepend(Object.assign(document.createElement("span"), { className: "square", lang: "ja", textContent: row.square, ariaHidden: "true" }));
    const part = row.end?.match(/^(\d+)\/(\d+)$/);
    if (part) b.style.setProperty("--done", `${(100 * Number(part[1])) / Number(part[2])}%`);
    const sub = row.sub && (row.kind === "house" ? row.sub : words_.second(row.sub, settings.romaji === "On", settings.english === "On"));
    if (sub) words.append(Object.assign(document.createElement("small"), { textContent: sub }));
    if (row.tiles) {
      const line = Object.assign(document.createElement("span"), { className: "tiles", lang: "ja" });
      line.append(...row.tiles.map((letter) => Object.assign(document.createElement("i"), { textContent: letter })));
      words.append(line);
    }
    b.append(words);
    if (row.end) b.append(Object.assign(document.createElement("em"), { textContent: row.end }));
    b.addEventListener("click", () => row.pick());
    return b;
  }));
  const wasShut = $("menu").hidden;
  $("menu").hidden = false;
  filled("menu");
  const replies = rows.filter((row) => row.reply !== undefined && !row.disabled);
  offerMic(replies.map((row) => ({ japanese: row.label, fits: row.reply! })), (i) => replies[i].pick());
  const target = (list.children[at] ?? list.querySelector("button:not(:disabled)")) as HTMLButtonElement | null;
  if (wasShut || at >= 0) (target && !target.disabled ? target : $("close-menu")).focus({ preventScroll: true });
  // A new list is read from the top, with its title and total.
  if (wasShut) $("menu").querySelector(".sheet")!.scrollTop = 0;
}
let toastTimer: ReturnType<typeof setTimeout>;
function toast(said: string) {
  const text = words_.note(said, settings.romaji === "On", settings.english === "On");
  // The two hang in the same place. The corner sign still names where she is.
  $("banner").hidden = true;
  $("toast").textContent = text;
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("toast").hidden = true), 2600);
}
const SOUNDS = { good: [660, 880, 1320], bad: [220, 160], coin: [990, 1320], door: [262, 330], pickup: [520, 780], bell: [880, 660, 880, 660] };
const game: Game = {
  say, menu, closeMenu, save,
  keep: purse,
  pay(yen) { if (save.yen < yen) return false; save.yen -= yen; purse(); return true; },
  earn(yen) { save.yen += yen; purse(); },
  item(id, item) {
    items[id] = item;
    // Kept too, so the bag still knows the name and picture after a reload.
    const known = (save.flags["main.items"] ??= {}) as Record<string, { ja: string; romaji: string; en: string; icon?: string }>;
    known[id] = { ja: item.ja, romaji: item.romaji, en: item.en, icon: item.icon?.toDataURL() };
    purse();
  },
  give(id, n = 1) { save.bag[id] = (save.bag[id] ?? 0) + n; purse(); },
  take(id, n = 1) { if ((save.bag[id] ?? 0) < n) return false; save.bag[id] -= n; if (!save.bag[id]) delete save.bag[id]; purse(); return true; },
  speak,
  me: () => ({ x: me.x, y: me.y }),
  chime: (kind) => chime(SOUNDS[kind], kind === "bell" ? 0.16 : 0.08),
  toast,
  enter: (id) => void show(id),
  alight(stop) { const [x, y] = STOPPED[stop]; comeOut({ x, y }); },
  closed(stop) { const [x, y] = STOPPED[stop]; return shutAt(x, y); },
};
function restoreItems() {
  for (const [id, it] of Object.entries((save.flags["main.items"] ?? {}) as Record<string, { ja: string; romaji: string; en: string; icon?: string }>)) {
    let icon: HTMLCanvasElement | undefined;
    if (it.icon) {
      const picture = new Image();
      icon = make(1, 1, () => {});
      picture.onload = () => { icon!.width = picture.width; icon!.height = picture.height; icon!.getContext("2d")!.drawImage(picture, 0, 0); };
      picture.src = it.icon;
    }
    items[id] ??= { ja: it.ja, romaji: it.romaji, en: it.en, icon };
  }
}
function openBag() {
  const rows = Object.entries(save.bag).map(([id, n]) => {
    const it = items[id] ?? { ja: id, romaji: "", en: "" };
    const eats = isGood(id) ? GOODS[id].use === "meal" || EATEN.includes(id) : id.startsWith("out_");
    return { label: it.ja, kind: "thing" as const, sub: [it.romaji, it.en].filter(Boolean).join(", "), icon: it.icon, end: `×${n}`, pick: () => (eats && id !== "out_nagagutsu" ? eatIt(id, it) : speak(it.ja)) };
  });
  const books: Row[] = [
    { label: "Cats", kind: "book", sub: "Meet them, and walk as one.", end: `${cats.met().length}/${cats.strays.length}`, pick: cats.list },
    { label: "Hidden letters", kind: "book", sub: "Behind roofs and in quiet corners.", end: String(hidden.found().length), pick: hidden.album },
  ];
  menu("Your bag", [...books, ...rows], rows.length ? "Tap a thing to hear its name. Food and drink can be had." : "No things yet. The shops in Shop Town sell them.", "bag");
}
/** Goods that are eaten or drunk when she likes. */
const EATEN = ["onigiri", "tea", "ice", "apple", "sweets", "melonBread", "sandwich", "cake", "cracker", "watermelon"];
function eatIt(id: string, it: Item) {
  menu(it.ja, [
    { label: "いただきます", sub: "itadakimasu, said before eating or drinking", pick: () => {
      if (!game.take(id)) return;
      chime([523, 659, 784], 0.09);
      closeMenu();
      say("タマ", "ごちそうさまでした。", "Gochisousama deshita.", `That was good. (${it.ja}, ${it.en})`);
    } },
    { label: "Back", pick: openBag },
  ]);
}

/* ── The story and the side quests ── */
const story = createStory({
  flags: save.flags, keep: purse, menu, closeMenu, speak, toast,
  chime: (kind) => game.chime(kind),
  earn: (yen) => game.earn(yen),
  help: (romaji, english) => [settings.romaji === "On" ? romaji : "", settings.english === "On" ? english : ""].filter(Boolean).join(" / "),
  level: () => (settings.story === "My level" ? LEVEL : 0),
  shut(at) {
    const to = "person" in at ? people.find((p) => p.name === at.person) : doors.find((d) => d.room === at.room);
    return !!to && !!shutAt(to.x, to.y + 8);
  },
  mark(at) {
    const from = room ? outside : me;
    let to: { x: number; y: number } | undefined = "person" in at ? people.find((p) => p.name === at.person) : doors.find((d) => d.room === at.room);
    if (!to) return false;
    // In another region: the way there starts at the airport bus.
    if (regionAt(to.x) !== regionAt(from.x)) to = doors.find((d) => d.room === "airport" && regionAt(d.x) === regionAt(from.x));
    if (to) town.setMark({ x: to.x, y: to.y + 8 }, from);
    return !!to;
  },
});
function questButton() {
  const b = Object.assign(document.createElement("button"), { type: "button", id: "quests", className: "px", textContent: "Quests" });
  b.style.pointerEvents = "auto";
  b.addEventListener("click", () => { closeWriter(); story.openLog(); });
  $("side").append(b);
}

/* ── The map ── */
let town: TownMap;
/** Which way Tama last walked, for the arrow on the radar. */
let heading = Math.PI / 2;
const view = { x: 0, y: 0, zoom: 1 };
const big = () => $<HTMLCanvasElement>("big");
let drawn = "";
function drawBig() {
  // A whole screen of map is heavy to paint: two dots to a point is sharp enough for it,
  // and it is painted only when something on it has changed (and once a second, for late-loading letters).
  const fine = Math.min(2, devicePixelRatio);
  const c = big(), w = Math.round(c.clientWidth * fine), h = Math.round(c.clientHeight * fine);
  const now = [japan, w, h, view.x, view.y, view.zoom, far_.x, far_.y, far_.k, me.x, me.y, heading, town.mark?.x, town.mark?.y, Math.floor(performance.now() / 1000)].join();
  if (now === drawn) return;
  drawn = now;
  if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h });
  const g = c.getContext("2d", { alpha: false })!;
  if (japan) town.country(g, w, h, { x: far_.x, y: far_.y, k: far_.k * fine }, regionAt(me.x), 5 * fine, REGIONS.map((r) => !!story.blocked(r.id)));
  else town.paint(g, w, h, view.x, view.y, view.zoom * fine, me, heading, 5 * fine, true);
  hide($("unmark"), japan || !town.mark);
}
function openBig() {
  // Only the places of this region can be hurried to; the others are a flight away.
  for (const b of document.querySelectorAll<HTMLElement>("#places button")) b.hidden = b.dataset.region !== String(regionAt(me.x));
  showJapan(false);
  Object.assign(view, { x: me.x, y: me.y, zoom: Math.max(0.45, Math.min(innerWidth / 900, innerHeight / 600)) });
}
/** Whether the full map shows the whole country, and where it is looking then. */
let japan = false;
const far_ = { x: 0, y: 0, k: 20 };
function showJapan(on: boolean) {
  japan = on;
  // All of the country, from the northern tip to the southern islands.
  if (on) Object.assign(far_, { x: -0.6, y: -0.2, k: Math.min(innerWidth / 21, innerHeight / 25) });
  $("to-japan").textContent = on ? "Town" : "Japan";
  $("region").textContent = on ? "Japan" : REGIONS[regionAt(me.x)].name;
  $("map-hint").textContent = on ? "Fly from the airport bus" : "Tap to mark a route";
  $("places").hidden = on;
  if (!on) view.zoom = Math.max(view.zoom, 0.3);
}
function zoomBy(by: number) {
  if (japan) {
    // Zooming far in goes back down to the town.
    far_.k = Math.max(8, far_.k * by);
    if (far_.k > 90) showJapan(false);
    return;
  }
  // Zooming out past the town shows the country it is in.
  if (by < 1 && view.zoom <= 0.21) return showJapan(true);
  view.zoom = Math.min(2.5, Math.max(0.2, view.zoom * by));
}
function buildMapControls() {
  const c = big(), fingers = new Map<number, { x: number; y: number }>();
  let travelled = 0;
  c.addEventListener("pointerdown", (e) => {
    if (!fingers.size) travelled = 0;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    c.setPointerCapture(e.pointerId);
  });
  c.addEventListener("pointermove", (e) => {
    const was = fingers.get(e.pointerId);
    if (!was) return;
    const other = [...fingers].find(([id]) => id !== e.pointerId)?.[1];
    if (other) {
      // Two fingers: the gap between them sets the zoom.
      const before = Math.hypot(was.x - other.x, was.y - other.y), after = Math.hypot(e.clientX - other.x, e.clientY - other.y);
      if (before > 10) zoomBy(after / before);
      travelled = 99;
    } else {
      if (japan) {
        far_.x = Math.min(10, Math.max(-10, far_.x - (e.clientX - was.x) / far_.k));
        far_.y = Math.min(11, Math.max(-11, far_.y - (e.clientY - was.y) / far_.k));
      } else {
        const region = REGIONS[regionAt(me.x)];
        view.x = Math.min(region.x + region.wide, Math.max(region.x, view.x - (e.clientX - was.x) / view.zoom));
        view.y = Math.min(H, Math.max(0, view.y - (e.clientY - was.y) / view.zoom));
      }
      travelled += Math.abs(e.clientX - was.x) + Math.abs(e.clientY - was.y);
    }
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  });
  const lift = (e: PointerEvent) => {
    if (!fingers.delete(e.pointerId) || e.type !== "pointerup" || fingers.size || travelled > 8) return;
    // A tap marks a place, or takes the mark away again.
    const at = c.getBoundingClientRect();
    if (japan) {
      const pin = town.pinAt(e.clientX - at.left, e.clientY - at.top, at.width, at.height, far_);
      if (pin === regionAt(me.x)) showJapan(false);
      else if (pin >= 0) toast(story.blocked(REGIONS[pin].id) || `${REGIONS[pin].ja}: fly there from the airport bus.`);
      return;
    }
    const to = { x: view.x + (e.clientX - at.left - at.width / 2) / view.zoom, y: view.y + (e.clientY - at.top - at.height / 2) / view.zoom };
    const mark = town.mark;
    town.setMark(mark && Math.hypot(mark.x - to.x, mark.y - to.y) * view.zoom < 22 ? null : to, me);
  };
  c.addEventListener("pointerup", lift);
  c.addEventListener("pointercancel", lift);
  c.addEventListener("wheel", (e) => { e.preventDefault(); zoomBy(e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: false });
  $("zoom-in").addEventListener("click", () => zoomBy(1.3));
  $("zoom-out").addEventListener("click", () => zoomBy(1 / 1.3));
  $("to-japan").addEventListener("click", () => showJapan(!japan));
  $("unmark").addEventListener("click", () => town.setMark(null, me));
}

/* ── Flying: every region has a bus stop for its airport ── */
const arrival = REGIONS.map((r, i) => (i ? { x: r.x + 300, y: 247 } : { x: 985, y: 700 }));
function fly(to: number) {
  comeOut();
  Object.assign(me, { ...arrival[to], target: null, face: "down" });
  // After the area's sign has had its moment, so the two do not cover each other.
  setTimeout(() => toast(`${REGIONS[to].ja} に つきました！ (You have arrived in ${REGIONS[to].name}.)`), 2300);
  // The way on the map was to the airport bus; now point at the place itself.
  setTimeout(() => { if (!room && $("menu").hidden && $("talk").hidden) story.guide(); }, 5000);
}
/** Where each region's airport stands, picked by eye on open ground: its middle and its foot. */
const AIRPORTS: [number, number][] = [[1730, 200], [3930, 650], [5270, 268], [6914, 290], [7700, 1298]];
function buildAirports() {
  const half = 82, high = 112;
  AIRPORTS.forEach(([x, y], i) => {
    // The ground is cleared first: trees and the like give way, and so does what they would have stopped her with.
    const under = (tx: number, ty: number) => Math.abs(tx - x) < half && ty > y - high + 30 && ty < y + 24;
    for (let n = things.length - 1; n >= 0; n--) if (under(things[n].x, things[n].base)) things.splice(n, 1);
    for (const block of blocks) if (under((block[0] + block[2]) / 2, block[3])) block.fill(0);
    const t = add(airportTerminal(), x, y, { w: half * 2, h: 30 }, true);
    t.sign = { text: "くうこう", dy: AIRPORT_SIGN, size: 10 };
    doors.push({ x, y: y + 8, ja: "くうこう", title: "Airport", romaji: "kuukou", note: "To fly to another region.", room: "airport" });
    lights.push([x, y - 8, 40], [x - 56, y - 14, 24], [x + 56, y - 14, 24]);
    // A flight sets her down just outside.
    arrival[i] = { x, y: y + 14 };
  });
}

/* ── Zones: walking off one goes to the next ── */
let zone = -1, fade = 0;
/** The last place outdoors that she was free to be. */
const free = { x: 1050, y: 720 };
let told = 0;
const shutAt = (x: number, y: number) => story.blocked(ZONES[zoneAt(x, y)].name) || (regionAt(x) ? story.blocked(REGIONS[regionAt(x)].id) : "");
const last = { x: 0, y: 0 };
function watchZone(dt: number) {
  fade = Math.max(0, fade - dt * 2.5);
  if (room) return;
  const dx = me.x - last.x, dy = me.y - last.y, far = Math.hypot(dx, dy);
  if (far > 0.05 && far < 20) heading = Math.atan2(dy, dx);
  // Walked, hurried or carried into a place that is still shut: back she goes.
  const why = shutAt(me.x, me.y);
  if (why) {
    Object.assign(me, { ...free, target: null, safe: { ...free } });
    if (performance.now() - told > 2500) { told = performance.now(); toast(why); }
    return;
  }
  free.x = me.x; free.y = me.y;
  const now = zoneAt(me.x, me.y);
  if (now !== zone) {
    if (zone >= 0) {
      fade = 1;
      // Walked across, not carried there: step well inside, so one step back does not flip it again.
      if (far < 20) {
        const x = me.x + Math.cos(heading) * 18, y = me.y + Math.sin(heading) * 18;
        if (!solid(x, y) && zoneAt(x, y) === now) Object.assign(me, { x, y });
        me.target = null;
      }
    }
    zone = now;
    tally();
  }
  last.x = me.x; last.y = me.y;
  if (town.follow(me) && !covered()) toast("You have arrived.");
}
/** A board by each way out, naming the zone beyond it. */
function exits(g: CanvasRenderingContext2D, t: number) {
  const nudge = reduce() ? 0 : Math.round(Math.sin(t * 4) * 1.5);
  const arrows = { left: "◀", right: "▶", up: "▲", down: "▼" };
  g.font = `900 7px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
  for (const e of EXITS) {
    if (zoneAt(e.x, e.y) !== zone) continue;
    const region = regionAt(ZONES[e.to].box[0]);
    const closed = story.blocked(ZONES[e.to].name) || (region ? story.blocked(REGIONS[region].id) : "");
    const name = closed ? `${ZONES[e.to].name} (shut)` : ZONES[e.to].name;
    const text = e.dir === "right" ? `${name} ▶` : e.dir === "left" ? `◀ ${name}` : `${arrows[e.dir]} ${name}`;
    const w = Math.ceil(g.measureText(text).width) + 8;
    const x = Math.round(e.dir === "right" ? e.x - w / 2 + 18 + nudge : e.dir === "left" ? e.x + w / 2 - 18 - nudge : e.x);
    const y = e.y - 24 + (e.dir === "up" ? -nudge : e.dir === "down" ? nudge : 0);
    g.fillStyle = INK; g.fillRect(x - w / 2, y - 6, w, 12);
    g.fillStyle = closed ? "#B8ADB0" : "#FFD98A"; g.fillText(text, x, y + 0.5);
  }
}

const mapOpen = () => !$("map").hidden;
function openMap() {
  shut();
  keys.clear();
  me.target = null;
  $("map").hidden = false;
  $("close-map").focus();
  drawn = "";
  openBig();
}
function closeMap() { $("map").hidden = true; }
function openSettings() {
  shut();
  closeMap();
  keys.clear();
  me.target = null;
  $("settings").hidden = false;
  $("close-settings").focus();
}
function closeSettings() { $("settings").hidden = true; }
function apply() {
  lookUp();
  if (!volume.voice && "speechSynthesis" in window) speechSynthesis.cancel();
  document.body.classList.toggle("no-romaji", settings.romaji === "Off");
  document.body.classList.toggle("no-english", settings.english === "Off");
  document.body.classList.toggle("large", settings.buttons === "Large");
  document.body.classList.toggle("swapped", settings.stick === "Right");
  for (const k of VOLUMES) {
    $<HTMLInputElement>(`vol-${k}`).value = String(volume[k]);
    $(`vol-${k}`).style.setProperty("--at", `${volume[k]}%`);
    $(`vol-${k}-is`).textContent = volume[k] ? `${volume[k]}%` : "Off";
  }
  music();
  for (const b of document.querySelectorAll<HTMLButtonElement>("#settings [data-set]")) b.setAttribute("aria-pressed", String(settings[b.dataset.set as Setting] === b.textContent));
  fit();
}
function keep() {
  try { localStorage.setItem(STORE, JSON.stringify({ ...settings, ...volume })); } catch { /* It still holds until the page is closed. */ }
}

/* ── Sound: the app's street theme, and small notes made here ── */
const theme = $<HTMLAudioElement>("theme");
let heard = false;
function music() {
  theme.volume = volume.music / 100;
  if (!volume.music || document.hidden) theme.pause();
  // A browser only starts sound after a press.
  else if (heard) theme.play().catch(() => {});
}
let audio: AudioContext | null = null;
function chime(notes: number[], each: number) {
  if (!volume.effects || !heard) return;
  audio ??= new AudioContext();
  audio.resume();
  notes.forEach((hz, i) => {
    const note = audio!.createOscillator(), gain = audio!.createGain(), at = audio!.currentTime + i * each;
    note.type = "square";
    note.frequency.value = hz;
    gain.gain.setValueAtTime((volume.effects / 100) * 0.12, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + each);
    note.connect(gain).connect(audio!.destination);
    note.start(at);
    note.stop(at + each);
  });
}
const hear = () => { if (!heard) { heard = true; music(); } };
addEventListener("pointerup", hear);
addEventListener("keydown", hear);
document.addEventListener("visibilitychange", music);

function buildSettings() {
  // Nothing is held back from a beginner, so there is nothing to choose.
  $("story-row").hidden = !LEVEL;
  for (const k of VOLUMES) {
    const slider = $<HTMLInputElement>(`vol-${k}`);
    slider.addEventListener("input", () => {
      volume[k] = Number(slider.value);
      if (k === "music") setAppPref({ music: volume.music > 0 });
      hear(); apply(); keep();
    });
    // A sample of how loud it now is.
    slider.addEventListener("change", () => (k === "effects" ? chime([520, 780], 0.09) : k === "voice" ? speak("こんにちは") : undefined));
  }
  $("reset").addEventListener("click", () => { Object.assign(settings, USUAL); Object.assign(volume, LOUD); setAppPref({ music: true, showRomaji: true }); apply(); keep(); });
  for (const b of document.querySelectorAll<HTMLButtonElement>("#settings [data-set]")) {
    b.addEventListener("click", () => {
      settings[b.dataset.set as Setting] = b.textContent!;
      if (b.dataset.set === "romaji") setAppPref({ showRomaji: b.textContent === "On" });
      if (b.dataset.set === "listening") {
        setAppPref({ listening: b.textContent === "On" });
        if (b.textContent === "Off") reveal();
      }
      chime([440], 0.05);
      keep();
      apply();
    });
  }
}
function buildPlaces() {
  PLACES_ON_MAP.forEach((a, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "px";
    b.textContent = a.name;
    b.dataset.area = String(i);
    b.dataset.region = String(regionAt(a.x));
    b.addEventListener("click", () => { Object.assign(me, { x: a.x, y: a.y, target: null, face: "down" }); closeMap(); });
    $("places").append(b);
  });
}
/** Under the sign: what the story asks next. A tap shows the way. */
let asked = "";
function nextUp() {
  const to = story.next();
  // Indoors it shows only where the next step is this very room: the way back into talk that was closed.
  const here = !!to && (!room || ("room" in to.at && to.at.room === roomId));
  const text = to && here ? `▶ ${to.goal}` : "";
  $("next").hidden = !text;
  if (text !== asked) $("next").textContent = asked = text;
}
/** Once, on the first visit: who she is, how to move and where to go. It does not stop her walking. */
function welcome() {
  if (save.flags["main.welcomed"] || story.next()?.id !== "story1" || story.next()?.step) return;
  save.flags["main.welcomed"] = true;
  story.guide();
  $("toast").hidden = true;
  const how = matchMedia("(pointer:coarse)").matches ? "Move with the round stick. Walk up to someone and press Talk." : "Move with the arrow keys or WASD. Walk up to someone and press E.";
  say("タマ", "ようこそ！", "Youkoso!", `Welcome! You are Tama. ${how} Granny has a favour to ask: the line on your map shows the way.`);
  $("talk").classList.add("welcome");
  $("more").textContent = "いこう！ Let's go";
  $("more").hidden = false;
  purse();
}
/** The sign counts the letters, and grey buildings are coloured as they come. */
function tally() {
  if (!hidden) return;
  const have = hidden.found();
  // By part of town: hiragana on its street, katakana in the city, their marked forms in the old town and the shops.
  const hira = (c: string) => c >= "ぁ" && c <= "ゖ", marked = (c: string) => c.normalize("NFD").length > 1;
  const any = () => true;
  coloured = [any, (c: string) => hira(c) && !marked(c), (c: string) => !hira(c) && !marked(c), (c: string) => !hira(c) && marked(c), any, (c: string) => hira(c) && marked(c), any].map((fits) => have.some(fits));
  $("found").replaceChildren(Object.assign(document.createElement("i"), { textContent: have.at(-1) ?? "か", className: have.length ? "got" : "" }), ` ${have.length} / ${LETTERS}`);
  $("found").setAttribute("aria-label", `${have.length} of ${LETTERS} letters found`);
  $("goal").textContent = "Hidden letters";
}
addEventListener("keydown", (e) => {
  if (padOpen()) return;
  if ((e.code === "Enter" || e.code === "Space") && (e.target as Element).closest("button")) return;
  if (e.code === "KeyM") { if (!e.repeat && !settingsOpen() && !menuOpen() && !room) mapOpen() ? closeMap() : openMap(); return; }
  if (padOpen()) return;
  if (e.code === "Escape") { closeWriter(); closeMap(); closeSettings(); closeMenu(); return shut(); }
  if (covered()) return;
  if (e.code === "Space") { e.preventDefault(); if (!e.repeat) jump(); return; }
  if (e.code === "KeyT") return talkMore();
  if (["KeyE", "Enter"].includes(e.code)) { e.preventDefault(); if (!e.repeat) press(); return; }
  if (e.key === "Shift") keys.add("Run");
  if (/^(Arrow|Key[WASD])/.test(e.code)) { e.preventDefault(); keys.add(e.code); me.target = null; if (talking) shut(); }
});
addEventListener("keyup", (e) => keys.delete(e.key === "Shift" ? "Run" : e.code));
addEventListener("blur", () => { keys.clear(); hold(false); });
const inWorld = (e: PointerEvent) => ({ x: camX + (e.clientX * ratio) / scale, y: camY + (e.clientY * ratio) / scale });
canvas.addEventListener("pointerdown", (e) => {
  shut();
  const at = inWorld(e), thing = under(at.x, at.y);
  wanted = thing ? { x: thing.x, y: thing.y } : null;
  me.target = thing ? { ...thing.stand } : at;
});
canvas.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") mouse = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener("pointerleave", () => (mouse = null));
$("act").addEventListener("click", press);
$("jump").addEventListener("pointerdown", jump);
$("jump").addEventListener("click", (e) => { if (!e.detail) jump(); });
// Runs only while the button is held.
const hold = (on: boolean) => { sprint = on; $("sprint").setAttribute("aria-pressed", String(on)); };
$("sprint").addEventListener("pointerdown", (e) => { $("sprint").setPointerCapture(e.pointerId); hold(true); });
$("sprint").addEventListener("lostpointercapture", () => hold(false));
$("sprint").addEventListener("keydown", (e) => { if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); hold(true); } });
$("sprint").addEventListener("keyup", () => hold(false));
$("sprint").addEventListener("blur", () => hold(false));
$("shut").addEventListener("click", shut);
$("more").addEventListener("click", talkMore);
$("hear").addEventListener("click", () => speak($("ja").textContent!, $("who").textContent!));
$("gear").addEventListener("click", openSettings);
// Inside the app, the town covers the menu, and can be swapped for the older side-on street.
if (window.parent !== window && new URLSearchParams(location.search).has("app")) {
  // The rest of the app is reached from here.
  const pages = Object.assign(document.createElement("button"), { type: "button", id: "pages", className: "px", textContent: "Lessons" });
  pages.addEventListener("click", openPages);
  const house = Object.assign(document.createElement("button"), { type: "button", id: "house", className: "px", hidden: true });
  $("side").append(house, pages);
  // In Settings, where a stray thumb cannot reach it while walking.
  const leave = Object.assign(document.createElement("button"), { type: "button", id: "leave", className: "px", textContent: "Old street" });
  leave.addEventListener("click", () => window.parent.postMessage("town25:leave", location.origin));
  const street = Object.assign(document.createElement("div"), { className: "row" });
  street.append(Object.assign(document.createElement("b"), { textContent: "Street" }), leave);
  $("settings").querySelector(".rows")!.append(street);
}
$("close-menu").addEventListener("click", closeMenu);
for (const button of document.querySelectorAll("[data-show]")) button.addEventListener("click", reveal);
for (const button of document.querySelectorAll("[data-slow]")) button.addEventListener("click", () => speak(unheard.text, unheard.who, true));
$("menu-again").addEventListener("click", () => (replay ? replay() : speak($("menu-ja").textContent!, $("menu-title").textContent!)));
$("bag").addEventListener("click", openBag);
$("out").addEventListener("click", leave);
$("close-settings").addEventListener("click", closeSettings);
$("mini").addEventListener("click", openMap);
$("close-map").addEventListener("click", closeMap);

const pad = $("stick"), knob = $("knob");
function lean(e: PointerEvent) {
  if (!pad.hasPointerCapture(e.pointerId)) return;
  const box = pad.getBoundingClientRect();
  let x = e.clientX - box.left - box.width / 2, y = e.clientY - box.top - box.height / 2;
  const far = Math.hypot(x, y);
  if (far > 36) { x *= 36 / far; y *= 36 / far; }
  knob.style.translate = `${x}px ${y}px`;
  stick.x = far > 8 ? x / 36 : 0;
  stick.y = far > 8 ? y / 36 : 0;
  me.target = null;
}
pad.addEventListener("pointerdown", (e) => { pad.setPointerCapture(e.pointerId); shut(); lean(e); });
pad.addEventListener("pointermove", lean);
pad.addEventListener("lostpointercapture", () => { knob.style.translate = ""; stick.x = stick.y = 0; });
addEventListener("contextmenu", (e) => e.preventDefault());

/* ── The loop ── */
let area = -1;
let bannerTimer: ReturnType<typeof setTimeout>;
function update(dt: number) {
  let dx = stick.x, dy = stick.y;
  if (keys.has("ArrowLeft") || keys.has("KeyA")) dx -= 1;
  if (keys.has("ArrowRight") || keys.has("KeyD")) dx += 1;
  if (keys.has("ArrowUp") || keys.has("KeyW")) dy -= 1;
  if (keys.has("ArrowDown") || keys.has("KeyS")) dy += 1;
  const tapped = !dx && !dy && me.target;
  settled -= dt;
  if (room && !covered()) room.update?.(dt);
  if (tapped) {
    dx = me.target!.x - me.x;
    dy = me.target!.y - me.y;
    if (Math.hypot(dx, dy) < 2) { me.target = null; dx = dy = 0; }
  }
  const long = Math.hypot(dx, dy);
  me.moving = false;
  if (long > 0.05 && !covered() && room?.seated) {
    if (settled <= 0) room.seated();
  } else if (long > 0.05 && !covered()) {
    // Shift runs.
    // A tapped walk goes no further than the spot, or a slow phone would step past it for ever.
    const pace = (sprint || keys.has("Run") ? RUN : SPEED) * dt;
    const step = tapped ? Math.min(pace, long) : pace * Math.min(1, long);
    const bx = me.x, by = me.y;
    // Each way on its own, so she slides along a wall.
    if (!solid(me.x + (dx / long) * step, me.y)) me.x += (dx / long) * step;
    if (!solid(me.x, me.y + (dy / long) * step)) me.y += (dy / long) * step;
    const moved = Math.hypot(me.x - bx, me.y - by);
    me.moving = moved > 0.05;
    me.moved += moved;
    if (!me.moving) me.target = null;
    if (Math.abs(dx) > Math.abs(dy) * 0.9) { me.face = "side"; me.flip = dx < 0 ? -1 : 1; }
    else me.face = dy < 0 ? "up" : "down";
  }
  if (me.air) {
    me.air += dt;
    if (me.air >= JUMP_TIME) {
      me.air = 0;
      // Never left standing inside something she was jumping over.
      if (solid(me.x, me.y)) Object.assign(me, me.safe);
    }
  } else me.safe = { x: me.x, y: me.y };
  if (room || document.hidden) alive.quiet();
  else alive.update(performance.now() / 1000, covered() ? 0 : dt, reduce(), time, heard ? volume.effects / 100 : 0);
  // Walking onto the mat at the bottom goes out.
  if (room && !room.shut && settled <= 0 && me.y > room.h - 5) leave();
  hide($("out"), !room || !!room.shut);
  hide($("mini"), !!room);
  // The hidden letters are a matter for outdoors.
  hide($("found"), !!room);
  hide($("goal"), !!room);
  const at = room ? -1 : areaAt(me.x, me.y);
  if (at !== area && at >= 0) {
    area = at;
    $("where").textContent = PLACES_ON_MAP[at].name;
    $("where-ja").textContent = PLACES_ON_MAP[at].ja;
    // Hung up afresh each time, so it drops in again.
    const banner = $("banner");
    banner.querySelector("b")!.textContent = PLACES_ON_MAP[at].ja;
    banner.querySelector("span")!.textContent = PLACES_ON_MAP[at].name;
    banner.hidden = true;
    void banner.offsetWidth;
    banner.hidden = false;
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => (banner.hidden = true), 2200);
  }
  near = covered() || settled > 0 ? null : lookAround();
  if (wanted && near && Math.hypot(near.x - wanted.x, near.y - wanted.y) < 20) { wanted = null; me.target = null; near.act(); }
  if (!me.target) wanted = null;
  const act = $<HTMLButtonElement>("act");
  const label = talking && !doorsFirst() ? "Close" : near?.label ?? "Talk";
  // Written only when they change: this runs every frame, and writing the same words again makes the browser lay the page out again.
  if (act.dataset.kind !== label) act.dataset.kind = label;
  write($("act-is"), label);
  if (act.disabled !== (!talking && !near)) act.disabled = !talking && !near;
  hide($("hint"), !near || (talking && !doorsFirst()));
  write($("hint"), near ? `${near.label}: press E` : "");
  // The hint comes and goes, so a screen reader may miss it. This one is always there.
  write($("near-said"), near && !talking ? `${near.label}. Press E.` : "");
}
const hide = (el: HTMLElement, away: boolean) => { if (el.hidden !== away) el.hidden = away; };
const write = (el: HTMLElement, text: string) => { if (el.textContent !== text) el.textContent = text; };

const petals = Array.from({ length: 36 }, (_, i) => ({ x: i * 197, y: i * 131, s: 8 + (i % 5) * 3 }));
const letterArt = make(12, 12, (_, r) => { r(0, 0, 12, 12, INK); r(1, 1, 10, 10, GOLD); r(2, 2, 8, 8, CREAM); });
// The app's Movement setting wins over what the device asks for, as everywhere else in the app.
const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");
let movement = "auto";
try { movement = JSON.parse(localStorage.getItem("niholearn-storage") ?? "{}").state?.movement ?? "auto"; } catch { /* Follows the device. */ }
const reduce = () => movement === "off" || (movement !== "on" && lessMotion.matches);
// The same answer for what the stylesheet moves.
const stillness = () => document.body.classList.toggle("still", reduce());
stillness();
lessMotion.addEventListener("change", stillness);
keepKeyboardInBoxes();
let alive: Alive;
const FONT = "'Zen Kaku Gothic New','Noto Sans JP',sans-serif";

function cat3(g: CanvasRenderingContext2D, t: number) {
  const up = me.air ? Math.sin((Math.PI * me.air) / JUMP_TIME) * JUMP_HIGH : 0;
  g.fillStyle = "rgba(58,42,120,.3)";
  g.beginPath(); g.ellipse(me.x, me.y - 1, 8 - up / 5, 3 - up / 12, 0, 0, Math.PI * 2); g.fill();
  const step = me.air ? 2 : me.moving ? 1 + (Math.floor(me.moved / 5) % 2) : 0;
  const img = (cats.sprites() ?? cat)[me.face][step];
  g.save();
  g.translate(Math.round(me.x), Math.round(me.y - up));
  if (me.face === "side") g.scale(me.flip, 1);
  g.drawImage(img, -img.width / 2, -img.height + 1);
  // What she bought to wear, seen from the side.
  const worn = save.flags["shops_wearing"] as string | undefined;
  if (worn && me.face === "side" && isGood(worn)) g.drawImage(art(wornArt(worn)), -img.width / 2, -img.height + 1);
  g.restore();
}
function marker(g: CanvasRenderingContext2D, t: number, x: number, y: number, kind: string, name?: string, floor?: number) {
  const up = reduce() ? 0 : Math.round(Math.sin(t * 5) * 1.5);
  // Indoors the walls are full of signs, so a named thing is named on the floor, under Tama's feet, where it covers none.
  if (room && floor !== undefined && name) {
    const top = Math.round(Math.abs(me.x - x) < 16 ? Math.max(floor, me.y) : floor) + 3;
    if (top + 14 <= room.h) {
      g.font = `900 7px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
      const w = Math.ceil(g.measureText(name).width) + 8;
      g.fillStyle = INK; g.fillRect(x - w / 2 - 1, top + up, w + 2, 12); g.fillRect(x - 2, top - 2 + up, 4, 2);
      g.fillStyle = "#FFB938"; g.fillRect(x - w / 2, top + 1 + up, w, 10);
      g.fillStyle = INK; g.fillText(name, x, top + 6.5 + up);
      return;
    }
  }
  g.fillStyle = INK; g.fillRect(x - 8, y - 14 + up, 16, 13); g.fillRect(x - 2, y - 1 + up, 4, 2);
  g.fillStyle = kind === "Talk" ? "#FFF3DC" : "#FFB938"; g.fillRect(x - 7, y - 13 + up, 14, 11);
  g.fillStyle = INK;
  if (kind === "Talk") for (const dx of [-4, -1, 2]) g.fillRect(x + dx, y - 8 + up, 2, 2);
  else if (kind === "Read") for (const dy of [-11, -8, -5]) g.fillRect(x - 4, y + dy + up, 8, 1);
  else if (kind === "Go in" || kind === "Leave") { g.fillRect(x - 3, y - 11 + up, 6, 9); g.fillStyle = "#FF7F5C"; g.fillRect(x - 2, y - 10 + up, 4, 8); }
  else { g.fillRect(x - 1, y - 11 + up, 2, 5); g.fillRect(x - 1, y - 5 + up, 2, 2); }
  if (name) {
    g.font = `900 7px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = Math.ceil(g.measureText(name).width) + 8;
    g.fillStyle = INK; g.fillRect(x - w / 2, y - 26 + up, w, 10);
    g.fillStyle = "#fff"; g.fillText(name, x, y - 21 + up);
  }
}
/** What the mouse is over, and the marker over whatever can be used. */
function markers(g: CanvasRenderingContext2D, t: number) {
  const over = mouse && !covered() ? under(camX + (mouse.x * ratio) / scale, camY + (mouse.y * ratio) / scale) : null;
  canvas.style.cursor = over ? "pointer" : "";
  if (near && !talking && !(over && over.x === near.x && over.y === near.y)) marker(g, t, Math.round(near.x), near.y, near.label, near.name, near.floor);
  if (over) marker(g, t, Math.round(over.x), over.y, over.label, over.name ?? (room ? undefined : people.find((p) => p.x === over.x)?.name ?? doors.find((d) => d.x === over.x && over.y > d.y - 30 && over.y < d.y)?.ja), over.floor);
}
/** A gold "!" over whoever a quest is waiting for. */
function quests(g: CanvasRenderingContext2D, t: number) {
  const bob = reduce() ? 0 : Math.round(Math.sin(t * 4) * 1.5);
  const flag = (x: number, y: number) => {
    g.fillStyle = INK; g.fillRect(x - 4, y - 11 + bob, 8, 13);
    g.fillStyle = "#FFB938"; g.fillRect(x - 3, y - 10 + bob, 6, 11);
    g.fillStyle = INK; g.fillRect(x - 1, y - 8 + bob, 2, 5); g.fillRect(x - 1, y - 2 + bob, 2, 2);
  };
  for (const p of people) if (story.waitsFor({ person: p.name }) && firstOfName(p) && near?.x !== p.x) flag(Math.round(p.x), Math.round(p.y - 30));
  for (const d of doors) if (d.room && story.waitsFor({ room: d.room }) && near?.x !== d.x) flag(Math.round(d.x), d.y - 34);
}
/** A picture that moves is only painted again while it is being shown. */
const onScreen = (img: object) => { (img as { shownAt?: number }).shownAt = performance.now(); };
function drawRoom(r: Room, t: number) {
  const vw = canvas.width / scale, vh = canvas.height / scale;
  const clamp = (v: number, size: number, view: number) => (view >= size ? (size - view) / 2 : Math.min(size - view, Math.max(0, v)));
  camX = Math.round(clamp(me.x - vw / 2, r.w, vw) * scale) / scale;
  // Room for the sign above and the buttons below.
  camY = Math.round((vh >= r.h ? (r.h - vh) / 2 : Math.min(r.h - vh + 40, Math.max(-24, me.y - vh / 2))) * scale) / scale;
  const g = screen;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = "#1E1440";
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.setTransform(scale, 0, 0, scale, -camX * scale, -camY * scale);
  g.imageSmoothingEnabled = false;
  g.drawImage(floor, 0, 0);
  const put = (th: RoomThing) => { const { w, h } = sizeOf(th.img); onScreen(th.img); g.drawImage(th.img, Math.round(th.x - w / 2), Math.round(th.base - h), w, h); };
  r.things.filter((th) => th.flat).forEach(put);
  const scene: { base: number; draw: () => void }[] = r.things.filter((th) => !th.flat).map((th) => ({ base: th.base, draw: () => put(th) }));
  for (const p of r.people) scene.push({ base: p.y, draw: () => {
    g.fillStyle = "rgba(58,42,120,.3)"; g.beginPath(); g.ellipse(p.x, p.y - 1, 7, 2.5, 0, 0, Math.PI * 2); g.fill();
    g.drawImage(p.img, Math.round(p.x - 7), Math.round(p.y - 24 - (!reduce() && Math.floor(t * 1.4 + p.x) % 4 === 0 ? 1 : 0)));
  } });
  if (!r.seated) scene.push({ base: me.y, draw: () => cat3(g, t) });
  scene.sort((a, b) => a.base - b.base).forEach((s) => s.draw());
  r.draw?.(g, t);
  markers(g, t);
}

function draw(t: number) {
  if (room) return drawRoom(room, t);
  const vw = canvas.width / scale, vh = canvas.height / scale;
  const clamp = (v: number, size: number, view: number) => (view >= size ? (size - view) / 2 : Math.min(size - view, Math.max(0, v)));
  // The view stays inside the zone, with a little of the roofs just above it.
  const [zx0, top, zx1, bottom] = ZONES[Math.max(0, zone)].box;
  const zy0 = top ? top - 24 : 0, zy1 = bottom < H ? bottom + 24 : H;
  camX = Math.round((zx0 + clamp(me.x - zx0 - vw / 2, zx1 - zx0, vw)) * scale) / scale;
  camY = Math.round((zy0 + clamp(me.y - Math.min(24, vh * 0.16) - vh / 2 - zy0, zy1 - zy0, vh)) * scale) / scale;
  const g = screen;
  g.setTransform(1, 0, 0, 1, 0, 0);
  // The plain colour is only needed where no ground is painted: filling the whole screen twice is slow.
  if (!grounds.some((gr) => gr.x <= zx0 && gr.x + gr.wide >= zx1)) { g.fillStyle = "#8D70D6"; g.fillRect(0, 0, canvas.width, canvas.height); }
  g.setTransform(scale, 0, 0, scale, -camX * scale, -camY * scale);
  g.imageSmoothingEnabled = false;
  for (const gr of grounds) if (gr.x < camX + vw && gr.x + gr.wide > camX) g.drawImage(gr.img, gr.x, 0);
  const seen = (x: number, y: number, w: number, h: number) => x + w > camX && x - w < camX + vw && y > camY && y - h < camY + vh;
  // Water that moves.
  g.fillStyle = "#9DB9F2";
  const drift = reduce() ? 0 : t;
  for (let i = 0; i < 260; i++) {
    const x = Math.round((i * 89 + drift * (i % 2 ? 6 : 9)) % OLD);
    const y = i < 90 ? RIVER.top + 9 + ((i * 7) % 22) : SEA + 14 + ((i * 17) % 108);
    if (x + 6 < camX || x > camX + vw || y + 1 < camY || y > camY + vh) continue;
    const crossed = i < 90 ? WAYS.some((w) => Math.abs(x - w + 3) < 24) : x > PIER.x - 28 && x < PIER.x + PIER.w + 22;
    if (!crossed) g.fillRect(x, y, 6, 1);
  }
  const shadow = (x: number, y: number, rx: number, ry: number) => { g.fillStyle = "rgba(58,42,120,.3)"; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  const scene: { base: number; draw: () => void }[] = [];
  for (const thing of things) {
    const { img, x, base } = thing;
    if (!seen(x, base + 8, img.width, img.height + 8)) continue;
    const left = Math.round(x - img.width / 2), top = base - img.height;
    if (!thing.flat) shadow(x + 3, base - 1, img.width * 0.4, thing.fade ? 5 : 3);
    scene.push({ base, draw: () => {
      // Whatever Tama walks behind turns thin, so she is never lost.
      const hides = thing.fade && me.y < base - 3 && me.y > top + 6 && Math.abs(me.x - x) < img.width / 2 - 2;
      g.globalAlpha = hides ? 0.45 : 1;
      const open = thing.house ? openHouses!.has(thing.house) : thing.area === undefined || coloured[thing.area];
      onScreen(img);
      g.drawImage(open ? img : thing.grey!, left, top);
      if (thing.sign) {
        g.fillStyle = open ? INK : "#5B4A8C"; g.font = `900 ${thing.sign.size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(thing.sign.text, x, top + thing.sign.dy);
      }
      g.globalAlpha = 1;
    } });
  }
  for (const p of people) {
    if (!seen(p.x, p.y + 4, 12, 44)) continue;
    scene.push({ base: p.y, draw: () => alive.drawPerson(g, p) });
  }
  const sight = { x: camX, y: camY, w: vw, h: vh };
  alive.items(g, scene, sight);
  for (const c of cats.about()) {
    if (!seen(c.wx, c.wy + 4, 12, 24)) continue;
    scene.push({ base: c.wy, draw: () => {
      const close = Math.hypot(c.wx - me.x, c.wy - me.y) < 30, img = cats.picture(c, close);
      shadow(c.wx, c.wy - 1, 8, 2.5);
      g.save();
      g.translate(Math.round(c.wx), Math.round(c.wy - (!reduce() && Math.floor(t * 1.2 + c.wx) % 5 === 0 ? 1 : 0)));
      if (!close) g.scale(c.facing, 1);
      g.drawImage(img, -img.width / 2, -img.height + 1);
      g.restore();
    } });
  }
  for (const l of hidden.list()) {
    if (!seen(l.x, l.y + 4, 8, 110)) continue;
    // One behind a house is drawn just before it, so the roof covers all but its top.
    scene.push({ base: l.roof ? l.roof.base - 0.5 : l.y, draw: () => {
      const bob = reduce() ? 0 : Math.round(Math.sin(t * 3 + l.x) * (l.roof ? 1.5 : 2));
      const top = (l.roof ? l.roof.top : l.y - 17) + bob;
      if (!l.roof) shadow(l.x, l.y - 1, 6, 2);
      g.drawImage(letterArt, l.x - 6, top);
      g.fillStyle = INK; g.font = `700 8px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(l.character, l.x, top + 6.5);
    } });
  }
  scene.push({ base: me.y, draw: () => cat3(g, t) });
  scene.sort((a, b) => a.base - b.base).forEach((s) => s.draw());
  // Where a tap sent her: a paw print.
  if (me.target && !wanted) {
    const { x, y } = me.target;
    g.fillStyle = "#4B2A20";
    g.fillRect(x - 3, y - 1, 6, 4);
    for (const [dx, dy] of [[-5, -4], [-2, -6], [1, -6], [4, -4]]) g.fillRect(x + dx, y + dy, 2, 3);
  }
  alive.sky(g, sight);
  exits(g, t);
  quests(g, t);
  markers(g, t);
  // Falling petals.
  if (!reduce() && settings.petals === "On") for (const p of petals) {
    g.fillStyle = p.s % 2 ? PINK : WHITE;
    g.fillRect(Math.round(camX + ((p.x + t * p.s + Math.sin(t + p.y) * 8) % vw)), Math.round(camY + ((p.y + t * p.s * 0.7) % vh)), 2, 2);
  }
  // Evening and night, with light from doors, windows, lanterns and lamps.
  if (time) {
    g.globalCompositeOperation = "multiply";
    g.fillStyle = time === 1 ? "#FFB49A" : "#4A3C9C";
    g.fillRect(camX - 1, camY - 1, vw + 2, vh + 2);
    g.globalCompositeOperation = "lighter";
    const a = time === 1 ? 0.22 : 0.5;
    for (const [x, y, r] of lights) {
      if (!seen(x, y + r, r, r * 2)) continue;
      const c = g.createRadialGradient(x, y, 1, x, y, r);
      c.addColorStop(0, `rgba(255,190,90,${a})`);
      c.addColorStop(1, "rgba(255,190,90,0)");
      g.fillStyle = c;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.globalCompositeOperation = "source-over";
  }
  // Cloud, rain or snow. The snow country only has snow, and it never snows on the islands.
  const here = REGIONS[regionAt(me.x)].name;
  const weather = sky === "rain" && here === "Snow Country" ? "snow" : sky === "snow" && here === "Coral Isles" ? "cloudy" : sky;
  if (weather !== "sunny") {
    g.fillStyle = "rgba(58,56,110,.16)";
    g.fillRect(camX - 1, camY - 1, vw + 2, vh + 2);
  }
  if (weather === "rain" || weather === "snow") {
    const rain = weather === "rain", fall = reduce() ? 0 : t;
    g.fillStyle = rain ? "rgba(220,235,255,.75)" : WHITE;
    for (let i = 0; i < 110; i++) {
      const x = (i * 97 + fall * (rain ? -30 : 0) + (rain ? 0 : Math.sin(fall + i) * 6)) % vw, y = (i * 61 + fall * (rain ? 190 + (i % 5) * 12 : 14 + (i % 4) * 4)) % vh;
      g.fillRect(Math.round(camX + (x + vw) % vw), Math.round(camY + y), rain ? 1 : 2, rain ? 6 : 2);
    }
  }
  // Beyond the zone is dark.
  g.fillStyle = "#1E1440";
  if (camX < zx0) g.fillRect(camX - 1, camY - 1, zx0 - camX + 1, vh + 2);
  if (camX + vw > zx1) g.fillRect(zx1, camY - 1, camX + vw - zx1 + 1, vh + 2);
  if (camY < zy0) g.fillRect(camX - 1, camY - 1, vw + 2, zy0 - camY + 1);
  if (camY + vh > zy1) g.fillRect(camX - 1, zy1, vw + 2, camY + vh - zy1 + 1);
  if (fade && !reduce()) {
    g.fillStyle = `rgba(30,20,64,${fade})`;
    g.fillRect(camX - 1, camY - 1, vw + 2, vh + 2);
  }
  // Ten times a second is plenty for the radar.
  if (t - radarAt > 0.1) radar();
}
let radarAt = -1;
function radar() {
  radarAt = performance.now() / 1000;
  const little = $<HTMLCanvasElement>("little"), c = little.getContext("2d")!;
  town.paint(c, little.width, little.height, me.x, me.y, 0.75, me, heading, 5, false);
  c.font = `900 17px ${FONT}`; c.textBaseline = "top"; c.lineWidth = 4; c.strokeStyle = "#1B1230"; c.fillStyle = "#fff"; c.lineJoin = "round";
  const write = (text: string, x: number, align: CanvasTextAlign) => { c.textAlign = align; c.strokeText(text, x, 6); c.fillText(text, x, 6); };
  write(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), little.width - 8, "right");
  if (town.mark) write(`${town.metres(me)} m`, 8, "left");
}

function fit() {
  const wide = innerWidth * devicePixelRatio, high = innerHeight * devicePixelRatio;
  // Whole numbers only, so every square of the pictures stays square.
  const usual = Math.round(Math.min(wide / 200, high / 180));
  let full = Math.max(1, usual + (settings.camera === "Close" ? 1 : settings.camera === "Far" ? -1 : 0));
  // Indoors, step back until the back wall and the door are both in view.
  if (room) while (full > 2 && high / full < room.h + 24) full--;
  // A phone's very fine screen is painted at fewer dots per square and stretched by the browser:
  // the same view for about a third of the work.
  scale = devicePixelRatio > 2 ? Math.min(full, Math.max(3, Math.round(full * 0.6))) : full;
  ratio = (devicePixelRatio * scale) / full;
  canvas.width = Math.round(innerWidth * ratio);
  canvas.height = Math.round(innerHeight * ratio);
}

async function start() {
  const all = [...STREETS.street, ...STREETS.katakana, ...STREETS.kanji, ...PLACES].map((s) => s.sign).join("");
  await Promise.race([document.fonts.load("900 11px 'Zen Kaku Gothic New'", all), new Promise((r) => setTimeout(r, 1500))]);
  buildMap();
  festival({
    game, art, add: (img, x, base, block) => void add(img, x, base, block),
    person: (look_, name, x, y, act) => void people.push({ ...person(look_, name, x, y, []), act }),
    thing: (x, y, ja, title, act) => void doors.push({ x, y, ja, title, romaji: "", note: "", act }),
    voice(name, ja, file) { if (file) recorded.set(`${name}|${ja}`, file); speak(ja, name); },
    write: (word, title, done) => void openPad(word, { title, speak, onDone: done }),
    shows: () => ({ romaji: settings.romaji === "On", english: settings.english === "On" }),
  });
  buildAirports();
  outdoor = outdoorSpots(game, menuOpen);
  paint();
  cats = createCats(game, save, solid, () => volume.effects);
  hidden = createLetters(game, save, {
    building: (room) => { const t = things.find((t) => t.room === room); return t && { x: t.x, base: t.base, wide: t.img.width, high: t.img.height, city: !!t.city }; },
    corners: [...letterCorners, ...EXTRA.map((a) => a.letter)],
    solid, changed: tally,
  });
  alive = createAlive({ people, doors, grounds, walled, zoneAt, me, keep: [...letterCorners, ...EXTRA.map((a) => a.letter), ...EXITS, ...arrival] });
  town = createMap({
    wide: W, high: H, grounds, roads: ROADS, doors, solid: walled,
    buildings: things.filter((t) => t.img.width > 40 && !t.flat).map((t) => ({ x: t.x - t.img.width / 2 + 2, y: t.base - t.img.height * 0.55, w: t.img.width - 4, h: t.img.height * 0.55 })),
  });
  buildMapControls();
  Object.assign($<HTMLCanvasElement>("little"), { width: 240, height: 160 });
  buildPlaces();
  questButton();
  tally();
  addEventListener("resize", fit);
  buildSettings();
  apply();
  setInterval(lookUp, 30_000);
  let before = 0;
  const frame = (ms: number) => {
    const t = ms / 1000;
    const frameTime = before ? t - before : 0.016;
    update(Math.min(0.05, frameTime));
    before = t;
    watchZone(Math.min(0.05, frameTime));
    if (mapOpen()) drawBig();
    else draw(t);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  $("loading").remove();
  // For checking the sample from a script.
  Object.assign(window, { sample: { story, get greyHouses() { return things.filter((t) => t.house && !openHouses!.has(t.house)).map((t) => t.house!); }, picture: (g: CanvasRenderingContext2D, x: number, y: number) => {
    g.translate(-x, -y);
    for (const gr of grounds) g.drawImage(gr.img, gr.x, 0);
    for (const t of [...things].sort((a, b) => a.base - b.base)) g.drawImage(t.img, t.x - t.img.width / 2, t.base - t.img.height);
  }, folk: EXTRA.flatMap((a) => a.folkList ?? []), fly, me, get letters() { return hidden.list().map((l) => ({ kana: l.character, x: l.x, y: l.y })); }, cats, hidden, solid, doors, people, W, H, game, rooms: [...Object.keys(ROOMS), ...EXTRA.flatMap((a) => Object.keys(a.rooms))], areas: PLACES_ON_MAP, get zone() { return zone; }, get alive() { return alive; }, get mark() { return town.mark; }, get japan() { return japan; }, enter: show, out: comeOut,
    get room() { return room; }, get roomId() { return roomId; } } });
  restoreItems();
  purse();
  returnHere();
  followLink();
  $("next").addEventListener("click", () => (room ? story.entered(roomId) : story.guide()));
  setInterval(nextUp, 500);
  nextUp();
  welcome();
}
/** The next house of each street with the lesson that opens it, then the app's own pages. */
function openPages() {
  let next: { id: string; sign: string; missing: string[]; path: string }[] = [];
  try { next = JSON.parse(new URLSearchParams(location.hash.slice(1)).get("next") ?? "[]"); } catch { /* Only the pages, then. */ }
  const to = (path: string) => () => window.parent.postMessage({ type: "town25:open", path, from: room ? roomId : "" }, location.origin);
  const page = (label: string, path: string, picture: IconName): Row => ({ label, kind: "tile", icon: icon(picture), pick: to(path) });
  // "The flower shop" reads as "the flower shop" inside a sentence.
  const named = (id: string, sign: string) => doors.find((d) => d.room === id)?.title?.replace(/^The /, "the ") ?? `the ${sign} house`;
  menu("NihoLearn", [
    ...next.map((n): Row => ({ label: `Write ${n.missing[0]}`, sub: `to open ${named(n.id, n.sign)}`, kind: "house", square: n.missing[0], tiles: n.missing, pick: to(n.path) })),
    page("Today", "/", "today"), page("Learn", "/path", "learn"), page("Stories", "/stories", "stories"), page("Practice", "/practice", "practice"),
    page("Progress", "/progress", "progress"), page("Friends", "/friends", "friends"), page("Profile", "/profile", "profile"), page("Settings", "/settings", "settings"),
  ], next.length ? "A new house opens when you can write all its letters. The town waits here." : "The town waits here while you are away.", "pages");
}
/** A link from the app to a house (`?house=`, `?place=`, `?home=tama`) or a street (`?at=`) opens the town there. */
function followLink() {
  const go = new URLSearchParams(location.hash.slice(1)).get("go");
  if (!go) return;
  const street = go.startsWith("at:") ? go.slice(3) : "";
  const id = street === "katakana" ? STREETS.katakana[0].id : street === "kanji" ? STREETS.kanji[0].id
    : street === "town" ? PLACES.find((p) => p.area === "town")?.id : street === "seaside" ? PLACES.find((p) => p.area === "seaside")?.id : go;
  const door = doors.find((d) => d.room === (id === "school" ? "old-school" : id));
  if (!door?.room) return;
  // In a part of town the story has not opened yet she only looks in, and comes out where she stood.
  if (!shutAt(door.x, door.y + 8)) Object.assign(me, { x: door.x, y: door.y + 8, target: null });
  if (!street) show(door.room);
}
/** A reload, or a visit to the old street and back, finds her where she was. */
function returnHere() {
  const AT = "niholearn-2.5d-at";
  try {
    const [x, y] = JSON.parse(localStorage.getItem(AT) ?? "[]");
    if (Number.isFinite(x) && Number.isFinite(y) && !solid(x, y)) Object.assign(me, { x, y });
  } catch { /* She starts in the square. */ }
  addEventListener("pagehide", () => {
    const { x, y } = room ? outside : me;
    try { localStorage.setItem(AT, JSON.stringify([Math.round(x), Math.round(y)])); } catch { /* Not kept. */ }
  });
}
start();
