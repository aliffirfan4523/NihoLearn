import { PixelGrid } from "@/lib/street/pixel-grid";
import { SHOP_HEIGHT, SHOP_WIDTH } from "@/lib/street/shop-parts";

/** The kanji town: old wooden houses with curved roofs, and a castle on the hill. No green. */

const INK = "#2A1C18";
const COCOA = "#4B2A20";
const WOOD = "#C08A5A";
const DARK_WOOD = "#7A4B3A";
const WHITE = "#FFFFFF";
const CREAM = "#FFF3DC";
const CORAL = "#FF7F5C";
const DARK_CORAL = "#D9553A";
const GOLD = "#FFB938";
const DARK_GOLD = "#C97F1E";
const WISTERIA = "#A98BEB";
const DARK_WISTERIA = "#7657B8";
const LILAC = "#DCCEFC";
const PINK = "#FFC2CF";
const DEEP_PINK = "#F291A8";
const STONE = "#B8ADB0";
const DARK_STONE = "#857A80";
const SLATE = "#5C5670";
const DARK_SLATE = "#3F3A52";
const RED = "#D63A4F";
const BLUE = "#4F7BD9";
const LIGHT_BLUE = "#9DB9F2";
const SKIN = "#FFDCB8";
const PAPER = "#FFE9C4";

/** Plaster between dark posts. */
const timber = (wall: string, post = DARK_WOOD) => {
  const g = new PixelGrid(SHOP_WIDTH, SHOP_HEIGHT).rect(3, 9, 18, 18, wall);
  for (const x of [3, 20]) g.rect(x, 9, 1, 18, post);
  return g.rect(3, 18, 18, 1, post).rect(2, 26, 20, 1, DARK_STONE);
};
/** A tiled roof whose corners turn up. */
const curved = (g: PixelGrid, y: number, h: number, x: number, w: number, tile = SLATE, shade = DARK_SLATE) => {
  for (let j = 0; j < h; j++) {
    const inset = Math.round(((h - 1 - j) ** 1.3) * 1.1);
    g.rect(x + inset, y + j, w - inset * 2, 1, tile);
    for (let i = x + inset + 1; i < x + w - inset; i += 3) g.rect(i, y + j, 1, 1, shade);
  }
  return g.rect(x - 1, y + h - 2, 2, 1, tile).rect(x + w - 1, y + h - 2, 2, 1, tile).rect(x, y + h, w, 1, shade);
};
/** Paper doors that slide. */
const paper = (g: PixelGrid, x: number, w = 8) => {
  g.rect(x, 19, w, 7, DARK_WOOD).rect(x + 1, 20, w - 2, 6, PAPER);
  return g.rect(x + w / 2 - 1, 19, 2, 7, DARK_WOOD).rect(x + 1, 22, w - 2, 1, WOOD);
};
const curtain = (g: PixelGrid, x: number, w: number, colour: string) => {
  for (let i = 0; i < w; i++) if (i % 4 !== 3) g.rect(x + i, 19, 1, 3, colour);
  return g;
};

export const kanjiShops = {
  dumplings() {
    const g = timber(PAPER);
    curved(g, 4, 5, 1, 22, WOOD, DARK_WOOD);
    paper(g, 13, 6);
    curtain(g, 4, 9, RED);
    g.rect(4, 23, 9, 3, DARK_WOOD);
    // Dumplings on sticks along the counter.
    for (const [x, c] of [[5, DEEP_PINK], [7, WHITE], [9, GOLD], [11, DEEP_PINK]] as const) g.rect(x, 22, 1, 1, c).rect(x, 23, 1, 1, WHITE);
    return g.rect(21, 14, 2, 4, RED).rect(21, 13, 2, 1, INK);
  },
  mountain() {
    const g = timber("#E7C9A0");
    // Deep thatch.
    for (let j = 0; j < 9; j++) g.rect(10 - j, j + 1, 4 + j * 2, 1, j % 3 ? "#D9A875" : WOOD);
    g.rect(8, 1, 8, 1, DARK_WOOD).rect(1, 10, 22, 1, DARK_WOOD);
    for (let i = 4; i < 20; i += 2) g.rect(i, 19, 1, 7, WOOD);
    g.rect(13, 19, 6, 7, DARK_WOOD).rect(14, 20, 4, 6, COCOA).rect(5, 20, 6, 4, DARK_WOOD).rect(6, 21, 4, 2, GOLD);
    return g.rect(4, 25, 7, 1, DARK_WOOD).rect(5, 24, 5, 1, "#D9A875");
  },
  pottery() {
    const g = timber("#F0D8C6");
    g.rect(17, 0, 4, 9, DARK_CORAL).rect(17, 2, 4, 1, "#A83E28").rect(17, 5, 4, 1, "#A83E28").rect(16, 0, 6, 1, STONE);
    curved(g, 4, 5, 1, 22, "#9B5A3C", "#5A2F20");
    paper(g, 13, 6);
    g.rect(4, 22, 8, 1, DARK_WOOD).rect(4, 25, 8, 1, DARK_WOOD);
    return g.rect(5, 20, 2, 2, BLUE).rect(8, 20, 3, 2, CORAL).rect(5, 23, 3, 2, WISTERIA).rect(9, 23, 2, 2, WHITE);
  },
  moon() {
    const g = timber("#E4DAF6");
    curved(g, 3, 6, 1, 22, DARK_WISTERIA, "#54398F");
    g.rect(11, 1, 2, 2, GOLD);
    // A round window, lit from inside.
    g.ellipse(8, 22.5, 3.6, 3.6, DARK_WOOD).ellipse(8, 22.5, 2.6, 2.6, GOLD).rect(8, 20, 1, 5, DARK_WOOD);
    return paper(g, 13, 6);
  },
  photo() {
    const g = timber(CREAM);
    curved(g, 5, 4, 1, 22);
    // An old camera over the door.
    g.rect(8, 1, 8, 5, COCOA).ellipse(12, 3.5, 2, 2, LILAC).rect(14, 1, 1, 1, GOLD);
    g.rect(4, 20, 9, 6, DARK_WOOD).rect(5, 21, 3, 4, WHITE).rect(9, 21, 3, 4, WHITE).rect(6, 22, 1, 1, SKIN).rect(6, 23, 1, 2, BLUE).rect(10, 22, 1, 1, SKIN).rect(10, 23, 1, 2, RED);
    return paper(g, 14, 6);
  },
  school() {
    const g = timber("#D9A875", DARK_WOOD);
    for (let y = 11; y < 26; y += 2) g.rect(4, y, 16, 1, WOOD);
    g.rect(9, 0, 6, 6, CREAM).rect(8, 0, 8, 1, DARK_WOOD).ellipse(12, 3.5, 1.8, 1.8, WHITE).rect(12, 2, 1, 2, INK).rect(12, 3, 2, 1, INK);
    curved(g, 5, 4, 1, 22);
    for (const x of [4, 16]) g.rect(x, 20, 4, 4, DARK_WOOD).rect(x + 1, 21, 2, 2, LILAC);
    return paper(g, 8, 8);
  },
  trains() {
    const g = new PixelGrid(SHOP_WIDTH, SHOP_HEIGHT).rect(2, 9, 20, 18, "#B5603F").rect(1, 26, 22, 1, DARK_STONE);
    for (let y = 11; y < 26; y += 2) for (let x = 3 + (y % 4 ? 2 : 0); x < 21; x += 4) g.rect(x, y, 2, 1, "#9A4A30");
    curved(g, 4, 5, 1, 22, STONE, DARK_STONE);
    // The nose of a train looks out of its shed.
    g.rect(5, 19, 14, 8, INK).rect(7, 19, 10, 7, CREAM).rect(8, 20, 3, 2, DARK_WISTERIA).rect(13, 20, 3, 2, DARK_WISTERIA).rect(7, 23, 10, 1, CORAL).rect(8, 24, 1, 1, GOLD).rect(15, 24, 1, 1, GOLD);
    return g.rect(8, 26, 2, 1, STONE).rect(14, 26, 2, 1, STONE);
  },
  bank() {
    const g = new PixelGrid(SHOP_WIDTH, SHOP_HEIGHT).rect(2, 9, 20, 18, "#E8E0E2").rect(1, 25, 22, 2, STONE).rect(1, 8, 22, 2, STONE);
    for (let j = 0; j < 5; j++) g.rect(10 - j * 2, 3 + j, 4 + j * 4, 1, j === 4 ? STONE : WHITE);
    g.ellipse(12, 5.5, 1.6, 1.6, GOLD);
    for (const x of [3, 7, 15, 19]) g.rect(x, 18, 2, 7, WHITE).rect(x + 1, 18, 1, 7, STONE);
    return g.rect(10, 19, 4, 6, DARK_WOOD).rect(11, 20, 2, 5, COCOA).rect(12, 22, 1, 1, GOLD);
  },
  castle() {
    const g = new PixelGrid(SHOP_WIDTH, SHOP_HEIGHT);
    // Stone foot, white walls, a roof on every floor and gold fish on top.
    for (let j = 0; j < 5; j++) g.rect(3 - Math.floor(j / 2), 22 + j, 18 + Math.floor(j / 2) * 2, 1, j % 2 ? STONE : DARK_STONE);
    g.rect(4, 10, 16, 12, WHITE).rect(8, 4, 8, 4, WHITE);
    curved(g, 1, 3, 6, 12);
    curved(g, 7, 3, 3, 18);
    g.rect(7, 0, 1, 2, GOLD).rect(16, 0, 1, 2, GOLD).rect(10, 5, 1, 2, INK).rect(13, 5, 1, 2, INK);
    g.rect(2, 18, 20, 1, SLATE).rect(1, 19, 22, 1, DARK_SLATE).rect(5, 20, 2, 1, INK).rect(17, 20, 2, 1, INK);
    return g.rect(9, 21, 6, 6, INK).rect(10, 22, 4, 5, DARK_WOOD).rect(12, 22, 1, 5, COCOA).rect(11, 24, 1, 1, GOLD).rect(13, 24, 1, 1, GOLD);
  },
} satisfies Record<string, () => PixelGrid>;

type Thing = [width: number, height: number, draw: (g: PixelGrid) => void];

/** So many dumplings on a stick. */
const stick = (count: number): Thing => [10, 22, (g) => {
  g.rect(4, 1, 1, 20, WOOD);
  for (let i = 0; i < count; i++) g.ellipse(4.5, 4 + i * 5, 2.9, 2.6, [DEEP_PINK, WHITE, GOLD][i]);
  g.outline(INK);
}];
const framed = (g: PixelGrid, w: number, h: number, inside: string) => g.rect(0, 0, w, h, INK).rect(1, 1, w - 2, h - 2, WOOD).rect(2, 2, w - 4, h - 4, inside);
const portrait = (hair: string, top: string, more: (g: PixelGrid) => void): Thing => [16, 18, (g) => {
  framed(g, 16, 18, LILAC).rect(4, 12, 8, 4, top).rect(5, 5, 6, 7, SKIN).rect(5, 4, 6, 2, hair);
  more(g);
  g.rect(6, 8, 1, 1, INK).rect(9, 8, 1, 1, INK).rect(7, 10, 2, 1, DARK_CORAL);
}];

export const kanjiThings = {
  stickOne: stick(1),
  stickTwo: stick(2),
  stickThree: stick(3),
  river: [24, 16, (g) => { framed(g, 24, 16, "#FFD98A"); for (let j = 0; j < 12; j++) g.rect(7 + Math.round(Math.sin(j / 2) * 2) + Math.floor(j / 3), 2 + j, 6 + Math.floor(j / 3), 1, BLUE).rect(9 + Math.round(Math.sin(j / 2) * 2) + Math.floor(j / 3), 2 + j, 1, 1, j % 3 ? LIGHT_BLUE : WHITE); g.rect(3, 4, 2, 2, WOOD).rect(19, 9, 2, 2, WOOD); }],
  bucket: [18, 17, (g) => { g.rect(3, 6, 12, 10, WOOD).rect(2, 5, 14, 2, WOOD).outline(INK).rect(3, 5, 12, 2, LIGHT_BLUE).rect(5, 5, 3, 1, WHITE).rect(3, 9, 12, 1, DARK_WOOD).rect(3, 13, 12, 1, DARK_WOOD).rect(3, 1, 1, 4, DARK_WOOD).rect(14, 1, 1, 4, DARK_WOOD).rect(3, 1, 12, 1, DARK_WOOD); }],
  fire: [20, 22, (g) => {
    g.ellipse(10, 11, 5.4, 6.4, CORAL).rect(9, 2, 2, 5, CORAL).rect(6, 5, 2, 4, CORAL).rect(2, 17, 16, 2, DARK_WOOD).rect(4, 19, 12, 2, DARK_WOOD).outline(INK);
    g.ellipse(10, 13, 3.4, 4, GOLD).ellipse(10, 14.5, 1.8, 2, CREAM);
  }],
  clay: [20, 13, (g) => { g.ellipse(10, 8, 8.6, 5, DARK_WOOD).rect(2, 9, 16, 3, DARK_WOOD).outline(INK).ellipse(8, 6, 3, 1.6, WOOD).rect(13, 9, 2, 1, WOOD).rect(5, 10, 2, 1, COCOA).rect(11, 6, 1, 1, COCOA); }],
  sun: [20, 20, (g) => { g.ellipse(10, 10, 5.6, 5.6, CORAL); for (const [x, y, w, h] of [[9, 0, 2, 3], [9, 17, 2, 3], [0, 9, 3, 2], [17, 9, 3, 2], [3, 3, 2, 2], [15, 3, 2, 2], [3, 15, 2, 2], [15, 15, 2, 2]]) g.rect(x, y, w, h, GOLD); g.rect(7, 7, 2, 2, "#FFA98E"); }],
  moon: [22, 20, (g) => { framed(g, 22, 20, "#3E3170").ellipse(12, 9, 5, 5, "#FFD98A").ellipse(10.5, 8, 1.2, 1.2, GOLD).rect(13, 11, 2, 1, GOLD).rect(4, 4, 1, 1, WHITE).rect(18, 14, 1, 1, WHITE).rect(5, 13, 1, 1, WHITE).rect(2, 16, 18, 2, DARK_WISTERIA); }],
  rain: [22, 18, (g) => { framed(g, 22, 18, LIGHT_BLUE).ellipse(8, 6, 4, 2.4, WHITE).ellipse(13, 5.5, 4, 2.6, WHITE); for (const [x, y] of [[5, 9], [9, 10], [13, 9], [17, 10], [7, 13], [11, 13], [15, 13]]) g.rect(x, y, 1, 2, BLUE); }],
  man: portrait(COCOA, BLUE, (g) => g.rect(5, 6, 1, 2, COCOA).rect(10, 6, 1, 2, COCOA).rect(7, 12, 2, 3, WHITE)),
  woman: portrait(INK, RED, (g) => g.rect(4, 5, 1, 7, INK).rect(11, 5, 1, 7, INK).rect(6, 3, 4, 1, INK).rect(7, 12, 2, 1, WHITE).rect(10, 4, 2, 2, GOLD)),
  child: portrait(DARK_WOOD, GOLD, (g) => g.rect(5, 3, 1, 1, DARK_WOOD).rect(10, 3, 1, 1, DARK_WOOD).rect(5, 9, 1, 1, DEEP_PINK).rect(10, 9, 1, 1, DEEP_PINK)),
  openBook: [20, 13, (g) => { g.rect(1, 2, 9, 9, WHITE).rect(10, 2, 9, 9, WHITE).rect(1, 11, 18, 1, CORAL).outline(INK).rect(9, 2, 2, 9, STONE); for (const y of [4, 6, 8]) g.rect(3, y, 5, 1, WISTERIA).rect(12, y, 5, 1, WISTERIA); }],
  student: portrait(INK, INK, (g) => g.rect(4, 3, 8, 2, INK).rect(4, 5, 7, 1, DARK_STONE).rect(7, 13, 1, 1, GOLD).rect(7, 15, 1, 1, GOLD)),
  japan: [24, 17, (g) => { framed(g, 24, 17, WHITE).ellipse(12, 8.5, 4, 4, RED); }],
  car: [26, 14, (g) => {
    g.rect(1, 6, 24, 5, CORAL).rect(6, 2, 13, 4, CORAL).outline(INK).rect(7, 3, 5, 3, LILAC).rect(13, 3, 5, 3, LILAC).rect(22, 7, 3, 1, GOLD).rect(1, 9, 24, 1, DARK_CORAL);
    for (const x of [7, 19]) g.ellipse(x, 11, 2.8, 2.8, INK).ellipse(x, 11, 1.2, 1.2, STONE);
  }],
  modelTrain: [28, 14, (g) => { g.rect(1, 2, 26, 8, CREAM).outline(INK).rect(1, 7, 26, 2, CORAL).rect(1, 2, 26, 1, STONE); for (let i = 0; i < 4; i++) g.rect(3 + i * 6, 4, 4, 3, DARK_WISTERIA).rect(3 + i * 6, 4, 1, 1, LILAC); for (const x of [4, 9, 17, 22]) g.rect(x, 10, 3, 2, INK); g.rect(0, 12, 28, 1, DARK_WOOD); }],
  lamp: [14, 18, (g) => { g.rect(6, 0, 2, 4, INK).ellipse(7, 9, 5, 5, GOLD).rect(5, 13, 4, 3, STONE).outline(INK).ellipse(7, 9, 3, 3, CREAM).rect(6, 8, 1, 4, DARK_GOLD).rect(8, 8, 1, 4, DARK_GOLD).rect(5, 14, 4, 1, DARK_STONE); }],
  gold: [22, 13, (g) => { g.rect(2, 7, 8, 5, GOLD).rect(12, 7, 8, 5, GOLD).rect(7, 2, 8, 5, GOLD).outline(INK); for (const [x, y] of [[2, 7], [12, 7], [7, 2]]) g.rect(x, y, 8, 1, "#FFD98A").rect(x, y + 4, 8, 1, DARK_GOLD); g.rect(10, 7, 2, 5, INK); }],
  coin: [14, 14, (g) => { g.ellipse(7, 7, 6.4, 6.4, INK).ellipse(7, 7, 5.4, 5.4, STONE).ellipse(7, 7, 4, 4, "#DAD2D5"); g.rect(4, 5, 1, 4, DARK_STONE).rect(6, 5, 2, 4, DARK_STONE).rect(9, 5, 2, 4, DARK_STONE); }],
  banknote: [24, 14, (g) => { g.rect(1, 1, 22, 12, LIGHT_BLUE).outline(INK).rect(2, 2, 20, 10, "#DCE6FB").ellipse(17, 7, 3, 3.6, LIGHT_BLUE).rect(16, 5, 2, 2, SKIN).rect(15, 8, 4, 2, BLUE).ellipse(8, 7, 2.6, 2.6, PINK).rect(3, 3, 4, 1, BLUE).rect(3, 10, 6, 1, BLUE); }],
  east: [24, 17, (g) => { framed(g, 24, 17, PINK).ellipse(12, 12, 5, 5, CORAL).rect(2, 12, 20, 3, WISTERIA).rect(11, 3, 2, 2, GOLD).rect(4, 6, 2, 1, GOLD).rect(18, 6, 2, 1, GOLD).rect(5, 13, 5, 1, WHITE); }],
  west: [24, 17, (g) => { framed(g, 24, 17, DARK_CORAL).rect(2, 2, 20, 3, DARK_WISTERIA).rect(2, 5, 20, 3, DEEP_PINK).ellipse(17, 11, 3, 3, GOLD).rect(2, 12, 20, 3, COCOA).rect(5, 9, 3, 3, COCOA).rect(4, 8, 5, 1, COCOA); }],
  north: [24, 17, (g) => {
    framed(g, 24, 17, LIGHT_BLUE).rect(2, 12, 20, 3, WHITE);
    for (let j = 0; j < 6; j++) g.rect(11 - j, 6 + j, 2 + j * 2, 1, j < 3 ? WHITE : SLATE);
    for (const [x, y] of [[4, 4], [8, 3], [16, 4], [20, 6], [5, 8], [18, 9]]) g.rect(x, y, 1, 1, WHITE);
  }],
} satisfies Record<string, Thing>;
