import type { GoodId } from "@/lib/street/goods";
import { MORE_BUILDINGS, MORE_FIXTURES, MORE_GOODS, PARASOL, PINE, SAIL, SIGHT_DRAWINGS, slidingDoors, windowPane, type BuildingDrawing, type SignBoard } from "@/lib/street/more-town-art";
import { PixelGrid } from "@/lib/street/pixels";
import { picture, postbox, tree, vending, type Picture } from "@/lib/street/scenery";
import type { Fixture, PlaceId, SightArt } from "@/lib/street/town";

/** The buildings, goods and street furniture of the town. No green. */

const INK = "#2A1C18";
const COCOA = "#4B2A20";
const WOOD = "#C08A5A";
const DARK_WOOD = "#7A4B3A";
const WHITE = "#FFFFFF";
const CREAM = "#FFF3DC";
const CORAL = "#FF7F5C";
const DARK_CORAL = "#D9553A";
const LIGHT_CORAL = "#FFA98E";
const GOLD = "#FFB938";
const DARK_GOLD = "#C97F1E";
const WISTERIA = "#A98BEB";
const DARK_WISTERIA = "#7657B8";
const LILAC = "#DCCEFC";
const PINK = "#FFC2CF";
const DEEP_PINK = "#F291A8";
const STONE = "#B8ADB0";
const DARK_STONE = "#857A80";
const RED = "#D63A4F";
const BLUE = "#4F7BD9";
const LIGHT_BLUE = "#9DB9F2";
const GLASS = "#E6DDF8";

export interface Building { picture: Picture; /** The board its name is painted on. */ sign: SignBoard }

const DRAWINGS: Record<PlaceId | "station", BuildingDrawing> = {
  ...MORE_BUILDINGS,
  station: [44, 32, { x: 14, y: 14, width: 16, height: 6, ink: INK }, (g) => {
    for (let j = 0; j < 7; j++) g.rect(15 - j, 1 + j, 14 + j * 2, 1, j % 2 ? DARK_CORAL : CORAL);
    g.rect(1, 8, 42, 4, CORAL).rect(1, 11, 42, 1, DARK_CORAL).rect(3, 12, 38, 19, CREAM);
    g.outline(INK).ellipse(22, 5.5, 3.5, 3.5, INK).ellipse(22, 5.5, 2.6, 2.6, WHITE).rect(21, 4, 1, 2, INK).rect(22, 5, 2, 1, INK);
    g.rect(13, 13, 18, 8, INK).rect(14, 14, 16, 6, WHITE).rect(16, 22, 12, 9, COCOA).rect(17, 23, 5, 8, "#5B4A8C").rect(22, 23, 5, 8, "#5B4A8C");
    windowPane(g, 5, 16, 6, 7); windowPane(g, 33, 16, 6, 7);
    g.rect(4, 27, 10, 1, WOOD).rect(5, 28, 1, 3, DARK_WOOD).rect(12, 28, 1, 3, DARK_WOOD).rect(32, 25, 6, 6, WISTERIA).rect(33, 26, 4, 2, WHITE).rect(33, 29, 2, 1, GOLD);
  }],
  clothes: [28, 28, { x: 6, y: 7, width: 16, height: 5, ink: INK }, (g) => {
    g.rect(3, 4, 22, 23, "#FFE6EC").rect(2, 3, 24, 3, DEEP_PINK).outline(INK).rect(5, 6, 18, 7, INK).rect(6, 7, 16, 5, WHITE);
    for (let i = 2; i < 26; i++) g.rect(i, 14, 1, 3 + (Math.floor(i / 2) % 2), Math.floor(i / 2) % 2 ? WHITE : DEEP_PINK);
    windowPane(g, 4, 18, 11, 9);
    // A dress on a stand.
    g.rect(9, 19, 1, 1, DARK_WOOD).rect(8, 20, 3, 2, CORAL).rect(7, 22, 5, 3, CORAL).rect(9, 25, 1, 1, DARK_WOOD);
    g.rect(17, 18, 7, 9, DARK_WOOD).rect(18, 19, 5, 5, GLASS).rect(22, 23, 1, 1, GOLD);
  }],
  konbini: [40, 26, { x: 9, y: 6, width: 22, height: 6, ink: DARK_WISTERIA }, (g) => {
    g.rect(1, 4, 38, 21, WHITE).rect(1, 4, 38, 2, CORAL).rect(1, 12, 38, 1, WISTERIA).rect(1, 13, 38, 1, GOLD).outline(INK);
    windowPane(g, 3, 16, 12, 9, STONE); windowPane(g, 27, 16, 10, 9, STONE);
    [CORAL, GOLD, WISTERIA, DEEP_PINK, GOLD].forEach((c, i) => g.rect(4 + i * 2, 19, 1, 2, c).rect(5 + i * 2, 22, 1, 2, c));
    [GOLD, WISTERIA, CORAL].forEach((c, i) => g.rect(29 + i * 2, 19, 1, 2, c).rect(29 + i * 2, 22, 1, 2, c));
    slidingDoors(g, 16, 15, 10);
  }],
  school: [56, 38, { x: 17, y: 20, width: 22, height: 5, ink: INK }, (g) => {
    g.rect(2, 10, 52, 27, CREAM).rect(1, 9, 54, 2, WOOD).rect(20, 3, 16, 8, CREAM).rect(19, 2, 18, 2, WOOD).outline(INK);
    g.ellipse(28, 7, 3, 3, INK).ellipse(28, 7, 2.2, 2.2, WHITE).rect(28, 5, 1, 2, INK).rect(28, 7, 1, 1, INK);
    for (const x of [4, 11, 39, 46]) for (const y of [13, 21, 29]) windowPane(g, x, y, 6, 6);
    windowPane(g, 20, 12, 7, 6); windowPane(g, 29, 12, 7, 6);
    g.rect(16, 19, 24, 7, INK).rect(17, 20, 22, 5, WHITE).rect(18, 26, 20, 1, STONE);
    slidingDoors(g, 18, 27, 10); slidingDoors(g, 28, 27, 10);
  }],
  supermarket: [48, 28, { x: 12, y: 5, width: 24, height: 7, ink: WHITE }, (g) => {
    g.rect(2, 4, 44, 23, "#FFF0E0").rect(1, 3, 46, 10, CORAL).rect(1, 12, 46, 1, DARK_CORAL).outline(INK);
    windowPane(g, 4, 15, 14, 8, STONE); windowPane(g, 30, 15, 14, 8, STONE);
    g.rect(6, 17, 10, 1, GOLD).rect(32, 17, 10, 1, GOLD);
    slidingDoors(g, 19, 15, 12);
    for (const [x, c] of [[3, RED], [9, GOLD], [32, LIGHT_CORAL], [38, WISTERIA]] as const) g.rect(x, 24, 6, 3, DARK_WOOD).rect(x + 1, 22, 4, 2, c).rect(x + 1, 25, 4, 1, WOOD);
  }],
  police: [26, 27, { x: 4, y: 6, width: 18, height: 5, ink: WHITE }, (g) => {
    g.rect(2, 5, 22, 21, WHITE).rect(1, 4, 24, 8, BLUE).outline(INK).rect(11, 0, 4, 3, INK).rect(12, 1, 2, 2, RED);
    windowPane(g, 3, 14, 8, 7, STONE);
    g.rect(13, 14, 9, 12, INK).rect(14, 15, 7, 11, GLASS).rect(14, 15, 1, 10, WHITE).rect(19, 20, 1, 2, INK).rect(3, 23, 8, 1, STONE);
  }],
  ramen: [28, 27, { x: 5, y: 7, width: 18, height: 5, ink: WHITE }, (g) => {
    g.rect(3, 6, 22, 20, WOOD).rect(1, 3, 26, 3, DARK_WOOD).rect(3, 1, 22, 2, DARK_WOOD).outline(INK).rect(4, 6, 20, 7, INK).rect(5, 7, 18, 5, RED);
    for (let i = 0; i < 4; i++) g.rect(7 + i * 4, 14, 3, 5, i % 2 ? RED : DARK_CORAL);
    g.rect(6, 13, 17, 1, INK).rect(7, 19, 15, 7, COCOA).rect(8, 19, 6, 7, "#FFE0A8").rect(15, 19, 6, 7, "#FFE0A8").rect(10, 19, 1, 7, WOOD).rect(17, 19, 1, 7, WOOD);
    g.rect(0, 13, 4, 6, CORAL).rect(0, 12, 4, 1, INK).rect(0, 19, 4, 1, INK).rect(0, 15, 4, 1, DARK_CORAL);
  }],
};
export const building = (id: PlaceId | "station"): Building => {
  const [width, height, sign, draw] = DRAWINGS[id];
  return { picture: picture(`building-${id}`, width, height, draw), sign };
};

/** A pole with wires, as on every street in Japan. */
export const powerPole = () =>
  picture("power-pole", 20, 54, (g) => {
    g.rect(9, 0, 2, 54, DARK_STONE).rect(9, 0, 1, 54, STONE).rect(2, 5, 16, 1, INK).rect(4, 10, 12, 1, INK);
    for (const x of [2, 6, 13, 17]) g.rect(x, 3, 1, 2, WHITE);
    g.rect(11, 13, 4, 6, STONE).rect(14, 13, 1, 6, DARK_STONE);
  });

export const trafficLight = () =>
  picture("traffic-light", 18, 34, (g) => {
    g.rect(2, 4, 2, 30, STONE).rect(2, 6, 6, 1, STONE).rect(6, 3, 12, 6, INK);
    [BLUE, DARK_GOLD, RED].forEach((c, i) => g.rect(7 + i * 4, 5, 2, 2, c));
  });

/** Five roofs, far away behind the kanji town. */
export const pagoda = () =>
  picture("pagoda", 26, 38, (g) => {
    g.rect(12, 0, 2, 5, DARK_GOLD);
    for (let i = 0; i < 5; i++) {
      const wide = 12 + i * 3 - (i % 2);
      g.rect(13 - Math.floor(wide / 2), 5 + i * 6, wide, 2, DARK_WISTERIA).rect(12 - Math.floor(wide / 2), 6 + i * 6, wide + 2, 1, DARK_WISTERIA).rect(16 - Math.floor(wide / 2), 7 + i * 6, wide - 6, 4, i % 2 ? RED : DARK_CORAL);
    }
    g.rect(3, 35, 20, 3, DARK_STONE);
  });

export const stoneLantern = () =>
  picture("stone-lantern", 10, 17, (g) => {
    g.rect(4, 1, 2, 2, STONE).rect(2, 3, 6, 2, STONE).rect(1, 5, 8, 1, STONE).rect(3, 6, 4, 4, STONE).rect(2, 10, 6, 1, STONE).rect(4, 11, 2, 4, STONE).rect(2, 15, 6, 2, STONE).outline(INK).rect(4, 7, 2, 2, GOLD).rect(5, 11, 1, 4, DARK_STONE);
  });

export const streetLamp = () =>
  picture("street-lamp", 10, 30, (g) => {
    g.rect(4, 6, 2, 22, DARK_STONE).rect(3, 28, 4, 2, INK).rect(2, 1, 6, 5, GOLD).outline(INK).rect(4, 2, 2, 3, WHITE).rect(3, 14, 4, 4, CORAL);
  });

/** The boss's long black car. */
export const bossCar = () =>
  picture("boss-car", 44, 15, (g) => {
    g.rect(11, 1, 21, 6, "#3A3040").rect(1, 6, 42, 6, "#3A3040").outline(INK);
    g.rect(13, 2, 8, 4, LILAC).rect(23, 2, 8, 4, LILAC).rect(14, 2, 1, 3, WHITE).rect(24, 2, 1, 3, WHITE).rect(2, 9, 40, 1, STONE).rect(1, 7, 2, 2, GOLD).rect(41, 7, 2, 2, RED);
    for (const x of [9, 34]) g.ellipse(x, 12, 3, 3, INK).ellipse(x, 12, 1.4, 1.4, STONE);
  });

const GOODS_ART: Record<GoodId, [number, number, (g: PixelGrid) => void]> = {
  ...MORE_GOODS,
  onigiri: [13, 12, (g) => { for (let j = 0; j < 9; j++) g.rect(6 - Math.ceil(j / 2), 1 + j, 1 + Math.ceil(j / 2) * 2, 1, WHITE); g.outline(INK).rect(4, 6, 5, 4, INK); }],
  tea: [9, 15, (g) => { g.rect(3, 1, 3, 2, WHITE).rect(2, 3, 5, 11, DARK_GOLD).outline(INK).rect(2, 6, 5, 4, CREAM).rect(4, 7, 1, 2, CORAL).rect(2, 3, 1, 3, GOLD); }],
  ice: [9, 16, (g) => { g.ellipse(4.5, 4.5, 3.5, 3.5, PINK).rect(1, 5, 7, 2, PINK).rect(2, 7, 5, 3, WOOD).rect(3, 10, 3, 3, WOOD).rect(4, 13, 1, 2, WOOD).outline(INK).rect(2, 3, 1, 2, WHITE).rect(3, 8, 1, 1, DARK_WOOD).rect(5, 10, 1, 1, DARK_WOOD); }],
  apple: [12, 12, (g) => { g.ellipse(6, 7, 4.8, 4.2, RED).outline(INK).rect(6, 1, 1, 3, DARK_WOOD).rect(3, 5, 1, 2, PINK); }],
  fish: [18, 10, (g) => { g.ellipse(8, 5, 6.4, 3.4, LIGHT_BLUE).rect(13, 4, 2, 2, LIGHT_BLUE).rect(15, 2, 2, 6, BLUE).outline(INK).rect(4, 4, 1, 1, INK).rect(7, 3, 1, 4, BLUE).rect(5, 7, 5, 1, WHITE); }],
  sweets: [15, 11, (g) => { for (const [x, c] of [[1, PINK], [6, WHITE], [11, GOLD]] as const) g.rect(x, 3, 3, 3, c); g.rect(2, 1, 1, 1, PINK); g.rect(1, 7, 13, 2, WISTERIA).outline(INK).rect(1, 4, 13, 1, DARK_WOOD); }],
  ramen: [18, 13, (g) => { g.rect(1, 5, 16, 3, RED).rect(3, 8, 12, 2, RED).rect(5, 10, 8, 2, RED).rect(2, 3, 14, 2, GOLD).outline(INK).rect(3, 3, 4, 1, CREAM).rect(9, 3, 3, 2, WHITE).rect(10, 3, 1, 1, DEEP_PINK).rect(3, 6, 12, 1, WHITE).rect(13, 0, 1, 4, DARK_WOOD).rect(15, 0, 1, 4, DARK_WOOD); }],
  gyoza: [19, 9, (g) => { for (const x of [2, 7, 12]) g.ellipse(x + 2.5, 5, 2.6, 2.8, CREAM).rect(x + 1, 5, 3, 2, DARK_GOLD); g.rect(1, 7, 17, 1, WHITE).outline(INK); }],
  rice: [18, 12, (g) => { g.ellipse(9, 7, 6, 5, GOLD).rect(1, 8, 16, 2, WHITE).rect(4, 10, 10, 1, WHITE).outline(INK); for (const [x, y, c] of [[6, 5, CORAL], [9, 3, CREAM], [11, 6, CORAL], [8, 6, WHITE]] as const) g.rect(x, y, 1, 1, c); }],
  hat: [18, 9, (g) => { g.rect(5, 1, 8, 5, GOLD).rect(1, 6, 16, 2, GOLD).outline(INK).rect(5, 5, 8, 1, CORAL); }],
  scarf: [15, 13, (g) => { g.rect(2, 1, 11, 4, WISTERIA).rect(8, 5, 4, 7, WISTERIA).outline(INK); for (const x of [4, 8]) g.rect(x, 1, 1, 4, WHITE); g.rect(8, 8, 4, 1, WHITE); }],
  glasses: [17, 8, (g) => { g.rect(1, 1, 6, 6, INK).rect(10, 1, 6, 6, INK).rect(2, 2, 4, 4, LIGHT_BLUE).rect(11, 2, 4, 4, LIGHT_BLUE).rect(7, 3, 3, 1, INK).rect(2, 2, 1, 1, WHITE).rect(11, 2, 1, 1, WHITE); }],
};
export const goodArt = (id: GoodId): Picture => picture(`good-${id}`, ...GOODS_ART[id]);

const FIXTURE_ART: Record<Fixture["art"], [number, number, (g: PixelGrid) => void]> = {
  ...MORE_FIXTURES,
  blackboard: [30, 18, (g) => { g.rect(0, 0, 30, 17, INK).rect(1, 1, 28, 15, WOOD).rect(2, 2, 26, 13, "#4A3F6B").rect(4, 4, 6, 1, WHITE).rect(4, 6, 1, 5, WHITE).rect(4, 11, 6, 1, WHITE).rect(13, 5, 8, 1, PINK).rect(13, 8, 11, 1, WHITE).rect(13, 11, 7, 1, GOLD).rect(20, 16, 4, 1, WHITE); }],
  desk: [20, 17, (g) => { g.rect(1, 6, 12, 2, WOOD).rect(2, 8, 1, 8, STONE).rect(11, 8, 1, 8, STONE).rect(15, 3, 2, 7, WOOD).rect(13, 10, 5, 1, WOOD).rect(17, 10, 1, 6, STONE).rect(14, 11, 1, 5, STONE).rect(3, 3, 6, 3, CORAL).outline(INK).rect(4, 4, 4, 1, WHITE); }],
  schoolbag: [14, 15, (g) => { g.rect(2, 2, 10, 12, RED).rect(4, 1, 6, 1, DARK_CORAL).outline(INK).rect(2, 8, 10, 1, "#A02236").rect(6, 8, 2, 2, GOLD).rect(3, 3, 1, 4, PINK); }],
  bicycle: [28, 18, (g) => {
    for (const x of [6, 21]) g.ellipse(x, 12, 5.4, 5.4, INK).ellipse(x, 12, 4, 4, LILAC).rect(x - 1, 11, 2, 2, INK);
    g.rect(8, 6, 10, 1, WHITE).rect(7, 6, 1, 6, WHITE).rect(13, 7, 1, 5, WHITE).rect(18, 3, 1, 5, WHITE).rect(19, 7, 1, 4, WHITE).rect(16, 2, 4, 1, INK).rect(6, 4, 4, 1, INK).rect(8, 12, 6, 1, WHITE).rect(3, 4, 3, 2, WHITE);
  }],
  map: [26, 18, (g) => { g.rect(0, 0, 26, 18, INK).rect(1, 1, 24, 16, CREAM).rect(1, 8, 24, 2, STONE).rect(9, 1, 2, 16, STONE).rect(17, 9, 2, 8, STONE).rect(3, 3, 4, 3, CORAL).rect(13, 3, 5, 3, WISTERIA).rect(3, 12, 4, 3, GOLD).rect(12, 12, 3, 3, LIGHT_BLUE).rect(21, 4, 2, 2, RED).rect(21, 12, 3, 3, PINK); }],
  phone: [14, 9, (g) => { g.rect(2, 4, 10, 4, DARK_WISTERIA).rect(1, 1, 12, 2, WISTERIA).rect(1, 3, 3, 1, WISTERIA).rect(10, 3, 3, 1, WISTERIA).outline(INK).rect(5, 5, 4, 2, WHITE); }],
};
export const fixtureArt = (id: Fixture["art"]): Picture => picture(`fixture-${id}`, ...FIXTURE_ART[id]);

/** Something that stands outside, to learn the word for. */
export const sightArt = (id: SightArt): Picture => (id in SIGHT_DRAWINGS ? picture(`sight-${id}`, ...SIGHT_DRAWINGS[id as keyof typeof SIGHT_DRAWINGS]) : SCENERY_SIGHTS[id as keyof typeof SCENERY_SIGHTS]());
/** Things that stood about as scenery, now with their names. */
const SCENERY_SIGHTS = {
  trafficLight: () => trafficLight(),
  vending: () => vending(),
  postbox: () => postbox(),
  cherryTree: () => tree("blossom"),
  stoneLantern: () => stoneLantern(),
  pine: () => pine(),
  parasol: () => parasol(),
  boatSail: () => sail(),
};
export const parasol = () => picture("parasol", ...PARASOL);
export const sail = () => picture("sail", ...SAIL);
export const pine = () => picture("pine", ...PINE);

export const shelf = () =>
  picture("shelf", 24, 12, (g) => { g.rect(1, 1, 22, 2, WOOD).rect(2, 3, 20, 8, DARK_WOOD).outline(INK).rect(2, 7, 20, 1, WOOD); for (let i = 0; i < 6; i++) g.rect(4 + i * 3, 5, 2, 2, [CORAL, GOLD, WISTERIA][i % 3]).rect(4 + i * 3, 9, 2, 2, [WISTERIA, PINK, GOLD][i % 3]); });

/** Friendship, on notes and in the bag. */
export const heart = (full: boolean) =>
  picture(`heart-${full}`, 9, 8, (g) => { g.art(1, 1, [".r...r.", "rrr.rrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."], { r: full ? CORAL : WHITE }).outline(INK); if (full) g.rect(2, 2, 1, 1, WHITE); });

export const purse = () =>
  picture("purse", 12, 11, (g) => { g.rect(4, 1, 1, 2, GOLD).rect(7, 1, 1, 2, GOLD).rect(2, 3, 8, 1, GOLD).rect(1, 4, 10, 5, CORAL).rect(2, 9, 8, 1, CORAL).outline(INK).rect(5, 3, 2, 1, DARK_GOLD).rect(3, 5, 1, 2, LIGHT_CORAL); });

/** What Tama has on, over her walking picture (20 x 15, facing right). Her head stays in one place at every step. */
export const wornArt = (id: GoodId): Picture =>
  picture(`worn-${id}`, 20, 15, (g) => {
    if (id === "hat") g.rect(12, 0, 5, 2, GOLD).rect(10, 2, 9, 1, GOLD).rect(12, 1, 5, 1, CORAL);
    if (id === "strawHat") g.rect(12, 0, 5, 2, "#F3D49A").rect(9, 2, 11, 1, "#F3D49A").rect(12, 1, 5, 1, RED);
    if (id === "scarf") g.rect(11, 9, 7, 1, WISTERIA).rect(10, 10, 5, 1, WISTERIA).rect(9, 11, 2, 2, DARK_WISTERIA).rect(13, 9, 1, 2, WHITE).rect(16, 9, 1, 1, WHITE);
    if (id === "glasses") for (const x of [12, 15]) g.rect(x, 4, 3, 1, INK).rect(x, 7, 3, 1, INK).rect(x, 4, 1, 4, INK).rect(x + 2, 4, 1, 4, INK);
  });

/** A wooden tile with a letter on it, 10 x 11. A gold one keeps its letter to itself. */
export const letterTile = (secret: boolean): Picture =>
  picture(`letter-tile-${secret}`, 10, 11, (g) => { g.rect(1, 1, 8, 8, secret ? GOLD : WHITE).rect(1, 9, 8, 1, secret ? DARK_GOLD : LILAC).outline(INK); });
