import type { PixelGrid } from "@/lib/street/pixel-grid";
import { door, shopWindow, walls } from "@/lib/street/shop-parts";

/** The katakana street: newer shops with flat fronts and one big thing on the roof, as in a Japanese city. No green. */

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

/** A flat front with a ledge along the top. */
const front = (wall: string, trim: string, shade: string) => walls(wall, trim).rect(2, 8, 20, 2, trim).rect(2, 10, 20, 1, shade);
const stripes = (g: PixelGrid, a: string, b: string) => {
  for (let i = 2; i < 22; i++) g.rect(i, 18, 1, 2 + (Math.floor(i / 2) % 2), Math.floor(i / 2) % 2 ? a : b);
  return g;
};
const glassDoor = (g: PixelGrid, x: number, frame: string) => g.rect(x, 20, 6, 7, frame).rect(x + 1, 21, 4, 6, GLASS).rect(x + 1, 21, 1, 5, WHITE).rect(x + 4, 23, 1, 2, frame);

export const katakanaShops = {
  wear() {
    const g = front("#FFE3E6", DEEP_PINK, RED);
    // A hanger on the roof.
    g.rect(11, 1, 2, 1, INK).rect(12, 2, 1, 2, INK);
    for (let j = 0; j < 4; j++) g.rect(11 - j * 2, 4 + j, 2, 1, INK).rect(12 + j * 2, 4 + j, 2, 1, INK);
    g.rect(5, 7, 14, 1, INK);
    glassDoor(g, 14, DEEP_PINK);
    g.rect(5, 20, 8, 7, DEEP_PINK).rect(6, 21, 6, 6, WHITE);
    return g.rect(8, 21, 2, 1, WOOD).rect(7, 22, 4, 3, BLUE).rect(7, 25, 1, 2, COCOA).rect(10, 25, 1, 2, COCOA).rect(8, 22, 2, 1, GOLD);
  },
  cake() {
    const g = front(CREAM, WHITE, PINK);
    // A strawberry cake as a roof.
    g.rect(4, 4, 16, 4, "#FFE0A8").rect(4, 3, 16, 2, WHITE).rect(4, 6, 16, 1, DEEP_PINK);
    for (const x of [5, 10, 17]) g.rect(x, 1, 2, 2, RED).rect(x, 1, 1, 1, LIGHT_CORAL);
    for (let i = 5; i < 20; i += 3) g.rect(i, 5, 1, 1, WHITE);
    stripes(g, DEEP_PINK, WHITE);
    door(g, 15, 6);
    g.rect(4, 22, 10, 5, DARK_WOOD).rect(5, 23, 8, 2, GLASS);
    return g.rect(6, 23, 2, 2, PINK).rect(9, 23, 2, 2, GOLD).rect(12, 23, 1, 2, DARK_WOOD);
  },
  iceCream() {
    const g = front("#E4EDFC", LIGHT_BLUE, BLUE);
    // Two scoops and their cone.
    g.ellipse(9, 4, 3, 2.6, PINK).ellipse(14, 4, 3, 2.6, WHITE).ellipse(11.5, 2.2, 2.6, 2.2, DARK_WOOD).rect(6, 6, 12, 2, WOOD).rect(8, 6, 1, 2, DARK_WOOD).rect(12, 6, 1, 2, DARK_WOOD).rect(16, 6, 1, 2, DARK_WOOD);
    stripes(g, LIGHT_BLUE, WHITE);
    door(g, 15, 6);
    g.rect(4, 22, 10, 5, WHITE).rect(4, 21, 10, 1, BLUE);
    [PINK, CREAM, WISTERIA, DARK_WOOD].forEach((c, i) => g.rect(5 + i * 2, 23, 2, 2, c));
    return g;
  },
  steak() {
    const g = front("#B5603F", COCOA, INK);
    for (let y = 12; y < 27; y += 2) for (let x = 4 + (y % 4 ? 2 : 0); x < 20; x += 4) g.rect(x, y, 2, 1, "#9A4A30");
    // A steak on its bone.
    g.ellipse(12, 4.5, 6, 3.4, RED).ellipse(12, 4.5, 4.4, 2, DEEP_PINK).rect(17, 4, 4, 1, WHITE).rect(20, 3, 2, 3, WHITE).rect(10, 4, 2, 1, WHITE);
    g.rect(2, 18, 20, 2, GOLD).rect(2, 19, 20, 1, DARK_GOLD);
    door(g);
    shopWindow(g);
    return g.rect(6, 22, 5, 2, "#FFD98A").rect(8, 21, 1, 4, DARK_WOOD);
  },
  tennis() {
    const g = front("#F1E4FF", WISTERIA, DARK_WISTERIA);
    // A racket and a ball.
    g.ellipse(9, 4, 4.4, 3.6, CORAL).ellipse(9, 4, 3.2, 2.5, WHITE).rect(13, 5, 2, 1, CORAL).rect(14, 6, 4, 2, DARK_WOOD).ellipse(18, 3, 1.6, 1.6, GOLD);
    for (const x of [7, 9, 11]) g.rect(x, 2, 1, 4, STONE);
    stripes(g, WISTERIA, WHITE);
    glassDoor(g, 14, DARK_WISTERIA);
    shopWindow(g, 4, 9);
    return g.rect(6, 22, 1, 2, CORAL).rect(8, 22, 1, 2, GOLD).rect(10, 22, 1, 2, BLUE);
  },
  coffee() {
    const g = front("#EBD3B8", DARK_WOOD, COCOA);
    // A cup on its saucer.
    g.rect(7, 2, 9, 4, WHITE).rect(8, 6, 7, 1, WHITE).rect(16, 3, 2, 1, WHITE).rect(17, 3, 1, 3, WHITE).rect(16, 5, 1, 1, WHITE).rect(7, 2, 9, 1, DARK_WOOD).rect(5, 7, 13, 1, STONE).rect(9, 0, 1, 1, STONE).rect(12, 0, 1, 1, STONE);
    stripes(g, DARK_WOOD, CREAM);
    door(g);
    shopWindow(g, 4, 9);
    return g.rect(6, 22, 5, 2, "#FFD98A").rect(4, 26, 4, 1, WOOD);
  },
  phone() {
    const g = front(WHITE, BLUE, "#2F55A8");
    // A smartphone lying on the roof.
    g.rect(5, 2, 14, 6, INK).rect(7, 3, 10, 4, LIGHT_BLUE).rect(8, 4, 2, 2, CORAL).rect(11, 4, 2, 2, GOLD).rect(14, 4, 2, 2, WHITE).rect(18, 4, 1, 2, STONE);
    g.rect(3, 18, 18, 1, BLUE);
    glassDoor(g, 14, BLUE);
    g.rect(4, 20, 9, 7, BLUE).rect(5, 21, 7, 6, GLASS).rect(5, 24, 7, 1, STONE);
    for (const x of [6, 8, 10]) g.rect(x, 22, 1, 2, INK).rect(x, 25, 1, 2, WISTERIA);
    return g;
  },
  tyre() {
    const g = front("#DCD4D6", GOLD, DARK_GOLD);
    g.ellipse(12, 4.2, 4.6, 4.2, INK).ellipse(12, 4.2, 2.4, 2.2, STONE).ellipse(12, 4.2, 1, 1, INK);
    // A garage door, half open, with a car behind it.
    g.rect(4, 18, 16, 9, DARK_STONE).rect(5, 19, 14, 1, STONE).rect(5, 21, 14, 6, INK).rect(7, 22, 10, 3, CORAL).rect(9, 21, 6, 1, LILAC).rect(6, 24, 12, 2, CORAL);
    return g.rect(7, 24, 2, 1, GOLD).rect(15, 24, 2, 1, GOLD).rect(7, 26, 2, 1, DARK_STONE).rect(15, 26, 2, 1, DARK_STONE);
  },
  hotel() {
    const g = walls("#F3E1EA", DARK_WISTERIA).rect(3, 1, 18, 26, "#F3E1EA").rect(3, 1, 1, 26, WISTERIA).rect(20, 1, 1, 26, WISTERIA).rect(2, 0, 20, 1, DARK_WISTERIA);
    for (const y of [2, 6]) for (const x of [5, 9, 13, 17]) g.rect(x, y, 2, 3, (x + y) % 3 ? GOLD : DARK_WISTERIA).rect(x, y + 2, 2, 1, WHITE);
    g.rect(7, 19, 10, 1, RED).rect(6, 20, 12, 1, RED).rect(8, 21, 8, 6, DARK_WOOD).rect(9, 21, 3, 6, GLASS).rect(12, 21, 3, 6, GLASS).rect(11, 24, 2, 1, GOLD);
    for (const x of [4, 18]) g.rect(x, 24, 2, 3, WOOD).rect(x, 22, 2, 2, DEEP_PINK);
    return g;
  },
  tower() {
    const g = walls(WHITE, RED);
    g.cells.forEach((row) => row.fill(null));
    // A steel tower in red and white, wider towards its feet.
    g.rect(11, 0, 2, 3, WHITE).rect(11, 3, 2, 3, RED).rect(10, 6, 4, 3, WHITE).rect(8, 9, 8, 2, RED).rect(8, 17, 8, 2, RED);
    for (let y = 11; y < 27; y++) {
      const wide = 3 + Math.floor((y - 11) / 2.4);
      const colour = Math.floor(y / 3) % 2 ? RED : WHITE;
      g.rect(12 - wide, y, 2, 1, colour).rect(10 + wide, y, 2, 1, colour);
      if (y % 3 === 0) g.rect(12 - wide, y, wide * 2, 1, RED);
    }
    return g.rect(8, 21, 8, 6, STONE).rect(8, 21, 8, 1, RED).rect(10, 22, 4, 5, DARK_WISTERIA).rect(11, 23, 2, 4, GLASS);
  },
} satisfies Record<string, () => PixelGrid>;

type Thing = [width: number, height: number, draw: (g: PixelGrid) => void];

export const katakanaThings = {
  sportswear: [20, 22, (g) => {
    g.rect(9, 0, 2, 2, DARK_WOOD).rect(6, 2, 8, 10, BLUE).rect(2, 3, 4, 8, BLUE).rect(14, 3, 4, 8, BLUE).rect(6, 13, 3, 8, BLUE).rect(11, 13, 3, 8, BLUE).rect(6, 12, 8, 2, BLUE).outline(INK);
    g.rect(9, 2, 2, 10, WHITE).rect(3, 3, 1, 8, WHITE).rect(16, 3, 1, 8, WHITE).rect(6, 14, 1, 7, WHITE).rect(13, 14, 1, 7, WHITE).rect(6, 12, 8, 1, LIGHT_BLUE);
  }],
  balloon: [14, 24, (g) => { g.ellipse(7, 7, 5.6, 6, CORAL).rect(6, 13, 2, 1, DARK_CORAL).outline(INK).rect(4, 4, 1, 4, WHITE).rect(7, 15, 1, 3, INK).rect(6, 18, 1, 3, INK).rect(7, 21, 1, 3, INK); }],
  letterA: [15, 15, (g) => { g.rect(1, 1, 13, 13, GOLD).outline(INK).rect(6, 3, 3, 1, COCOA).rect(5, 4, 2, 8, COCOA).rect(8, 4, 2, 8, COCOA).rect(5, 8, 5, 1, COCOA).rect(1, 13, 13, 1, DARK_GOLD); }],
  cake: [18, 15, (g) => {
    g.rect(2, 5, 14, 8, "#FFE0A8").rect(2, 4, 14, 3, WHITE).rect(7, 1, 4, 3, RED).rect(1, 13, 16, 1, STONE).outline(INK).rect(2, 9, 14, 1, DEEP_PINK).rect(8, 1, 1, 1, LIGHT_CORAL);
    for (const x of [3, 7, 12]) g.rect(x, 7, 2, 1, WHITE);
  }],
  cocoa: [14, 13, (g) => { g.rect(2, 4, 8, 8, CORAL).rect(10, 5, 3, 1, CORAL).rect(12, 5, 1, 5, CORAL).rect(10, 9, 2, 1, CORAL).outline(INK).rect(3, 4, 6, 1, DARK_WOOD).rect(4, 4, 2, 1, WHITE).rect(3, 7, 1, 3, LIGHT_CORAL).rect(4, 1, 1, 2, STONE).rect(7, 0, 1, 2, STONE); }],
  key: [18, 9, (g) => { g.ellipse(4.5, 4.5, 3.5, 3.5, GOLD).rect(7, 4, 10, 2, GOLD).rect(12, 6, 2, 2, GOLD).rect(15, 6, 2, 1, GOLD).outline(INK).rect(3, 4, 2, 2, INK).rect(8, 4, 8, 1, "#FFD98A"); }],
  iceCream: [12, 19, (g) => {
    g.ellipse(6, 5, 4.4, 4, PINK).rect(2, 7, 8, 2, PINK);
    for (let j = 0; j < 8; j++) g.rect(2 + Math.floor(j / 2), 9 + j, 8 - Math.floor(j / 2) * 2, 1, WOOD);
    g.outline(INK).rect(4, 3, 1, 2, WHITE).rect(4, 10, 1, 1, DARK_WOOD).rect(7, 10, 1, 1, DARK_WOOD).rect(5, 12, 2, 1, DARK_WOOD).rect(6, 0, 2, 1, RED);
  }],
  sauce: [10, 18, (g) => { g.rect(3, 1, 4, 3, RED).rect(3, 4, 4, 2, DARK_WOOD).rect(2, 6, 6, 11, DARK_WOOD).outline(INK).rect(2, 9, 6, 5, CREAM).rect(3, 10, 4, 1, CORAL).rect(3, 12, 3, 1, CORAL).rect(2, 6, 1, 3, WOOD); }],
  skis: [16, 28, (g) => { for (const x of [3, 9]) g.rect(x, 2, 3, 25, CORAL).rect(x + 1, 1, 1, 1, CORAL); g.outline(INK); for (const x of [3, 9]) g.rect(x + 1, 3, 1, 22, WHITE).rect(x, 14, 3, 3, COCOA); g.rect(14, 5, 1, 21, STONE).rect(13, 5, 3, 3, INK).rect(13, 23, 3, 1, INK); }],
  steak: [22, 12, (g) => { g.ellipse(11, 7, 9.6, 3.8, COCOA).ellipse(10, 5.5, 6, 3, "#B5603F").rect(15, 3, 3, 4, GOLD).outline(INK).rect(7, 4, 1, 3, COCOA).rect(10, 4, 1, 3, COCOA).rect(12, 4, 1, 3, COCOA).rect(16, 4, 1, 1, WHITE).rect(8, 1, 1, 2, STONE).rect(12, 0, 1, 2, STONE); }],
  toast: [14, 14, (g) => { g.ellipse(4.5, 4, 3.4, 3, WOOD).ellipse(9.5, 4, 3.4, 3, WOOD).rect(2, 4, 10, 9, WOOD).outline(INK).rect(3, 4, 8, 7, "#FFE0A8").rect(5, 5, 4, 4, GOLD).rect(5, 5, 2, 1, WHITE); }],
  coat: [20, 25, (g) => {
    g.rect(9, 0, 2, 2, DARK_WOOD).rect(5, 2, 10, 21, WOOD).rect(1, 4, 4, 11, WOOD).rect(15, 4, 4, 11, WOOD).outline(INK);
    g.rect(7, 2, 2, 5, "#D9A875").rect(11, 2, 2, 5, "#D9A875").rect(10, 6, 1, 17, DARK_WOOD).rect(5, 13, 10, 1, DARK_WOOD);
    for (const y of [9, 16]) g.rect(8, y, 1, 1, GOLD).rect(12, y, 1, 1, GOLD);
  }],
  racket: [14, 27, (g) => { g.ellipse(7, 7.5, 5.6, 6.4, CORAL).rect(6, 14, 2, 5, CORAL).rect(5, 18, 4, 8, DARK_WOOD).outline(INK).ellipse(7, 7.5, 4.2, 5, WHITE); for (const x of [4, 6, 8, 10]) g.rect(x, 4, 1, 7, STONE); for (const y of [5, 7, 9]) g.rect(3, y, 8, 1, STONE); g.rect(5, 21, 4, 1, WOOD); }],
  tie: [10, 22, (g) => { g.rect(3, 1, 4, 3, RED).rect(4, 4, 2, 2, RED).rect(3, 6, 4, 5, RED).rect(2, 11, 6, 6, RED).rect(3, 17, 4, 2, RED).rect(4, 19, 2, 1, RED).outline(INK); for (const y of [7, 11, 15]) g.rect(3, y, 2, 1, GOLD).rect(5, y + 1, 2, 1, GOLD); }],
  notebook: [15, 16, (g) => { g.rect(2, 1, 12, 14, WISTERIA).outline(INK).rect(5, 4, 7, 4, WHITE).rect(6, 5, 5, 1, STONE).rect(12, 1, 2, 14, DARK_WISTERIA); for (let y = 2; y < 15; y += 3) g.rect(0, y, 4, 1, STONE); }],
  coffee: [18, 13, (g) => { g.rect(4, 3, 9, 6, WHITE).rect(5, 9, 7, 1, WHITE).rect(13, 4, 3, 1, WHITE).rect(15, 4, 1, 4, WHITE).rect(13, 7, 2, 1, WHITE).rect(1, 10, 16, 2, LILAC).outline(INK).rect(5, 3, 7, 1, COCOA).rect(6, 0, 1, 2, STONE).rect(10, 0, 1, 2, STONE).rect(5, 5, 1, 3, LILAC); }],
  knife: [22, 7, (g) => { g.rect(1, 2, 13, 3, STONE).rect(3, 1, 10, 1, STONE).rect(14, 2, 7, 3, DARK_WOOD).outline(INK).rect(2, 2, 11, 1, WHITE).rect(16, 3, 1, 1, GOLD).rect(19, 3, 1, 1, GOLD); }],
  heart: [17, 15, (g) => { g.ellipse(5, 5, 3.8, 3.8, DEEP_PINK).ellipse(12, 5, 3.8, 3.8, DEEP_PINK); for (let j = 0; j < 8; j++) g.rect(1 + j, 6 + j, 15 - j * 2, 1, DEEP_PINK); g.outline(INK).rect(3, 3, 2, 2, WHITE); }],
  smartphone: [11, 17, (g) => { g.rect(1, 1, 9, 15, INK).rect(2, 3, 7, 10, LIGHT_BLUE).rect(4, 14, 3, 1, STONE); [CORAL, GOLD, WHITE, WISTERIA, DEEP_PINK, WHITE].forEach((c, i) => g.rect(3 + (i % 2) * 3, 4 + Math.floor(i / 2) * 3, 2, 2, c)); }],
  microphone: [12, 28, (g) => { g.ellipse(6, 5, 3.6, 4, STONE).rect(4, 9, 4, 6, INK).rect(5, 15, 2, 10, DARK_STONE).rect(1, 25, 10, 2, INK).outline(INK).rect(4, 3, 1, 1, WHITE).rect(6, 5, 1, 1, WHITE).rect(4, 6, 1, 1, WHITE).rect(5, 10, 2, 1, RED); }],
  memo: [14, 15, (g) => { g.rect(1, 1, 12, 13, "#FFD98A").outline(INK).rect(1, 1, 12, 2, CORAL).rect(3, 5, 8, 1, DARK_WOOD).rect(3, 7, 6, 1, DARK_WOOD).rect(3, 9, 7, 1, DARK_WOOD).rect(9, 12, 4, 2, GOLD); }],
  tyre: [22, 22, (g) => { g.ellipse(11, 11, 10, 10, INK).ellipse(11, 11, 5.6, 5.6, STONE).ellipse(11, 11, 2, 2, INK); for (const [x, y] of [[10, 1], [10, 20], [1, 10], [20, 10], [4, 4], [17, 4], [4, 17], [17, 17]]) g.rect(x, y, 2, 1, DARK_STONE); g.rect(10, 6, 2, 2, WHITE).rect(6, 10, 2, 2, WHITE).rect(14, 10, 2, 2, WHITE).rect(10, 14, 2, 2, WHITE); }],
  yoyo: [12, 24, (g) => { g.rect(5, 1, 2, 12, WHITE).rect(4, 0, 4, 2, WHITE).ellipse(6, 17, 5, 5, CORAL).outline(INK).ellipse(6, 17, 2.4, 2.4, GOLD).rect(3, 14, 1, 2, LIGHT_CORAL); }],
  uniform: [20, 22, (g) => { g.rect(6, 1, 8, 13, WHITE).rect(2, 2, 4, 6, WHITE).rect(14, 2, 4, 6, WHITE).rect(6, 14, 8, 3, RED).rect(6, 17, 3, 4, RED).rect(11, 17, 3, 4, RED).outline(INK).rect(8, 1, 4, 1, RED).rect(2, 7, 4, 1, RED).rect(14, 7, 4, 1, RED).rect(9, 5, 2, 7, RED).rect(8, 6, 1, 1, RED); }],
  towel: [18, 21, (g) => { g.rect(1, 1, 16, 1, DARK_WOOD).rect(4, 2, 10, 18, PINK).outline(INK).rect(4, 14, 10, 1, WHITE).rect(4, 16, 10, 1, WHITE).rect(5, 3, 1, 10, WHITE).rect(4, 19, 10, 1, DEEP_PINK); }],
  toilet: [18, 22, (g) => { g.rect(2, 2, 6, 11, WHITE).rect(2, 12, 13, 3, WHITE).rect(3, 15, 10, 3, WHITE).rect(4, 18, 7, 3, WHITE).outline(INK).rect(8, 11, 8, 1, LILAC).rect(3, 4, 2, 1, STONE).rect(3, 15, 10, 1, LILAC); }],
  camera: [18, 13, (g) => { g.rect(1, 3, 16, 9, COCOA).rect(6, 1, 6, 2, COCOA).outline(INK).ellipse(9, 7.5, 3.6, 3.6, STONE).ellipse(9, 7.5, 2.4, 2.4, DARK_WISTERIA).rect(8, 6, 1, 1, WHITE).rect(14, 4, 2, 2, GOLD).rect(2, 4, 3, 1, CORAL); }],
  towerModel: [14, 26, (g) => { g.rect(6, 1, 2, 4, WHITE).rect(6, 5, 2, 4, RED).rect(5, 9, 4, 4, WHITE).rect(4, 13, 6, 2, RED).rect(4, 15, 2, 4, WHITE).rect(8, 15, 2, 4, WHITE).rect(3, 19, 2, 4, RED).rect(9, 19, 2, 4, RED).rect(1, 23, 12, 2, DARK_WOOD).outline(INK).rect(5, 18, 4, 1, RED); }],
  melon: [15, 15, (g) => { g.ellipse(7.5, 8.5, 6, 5.4, "#FFD98A").rect(7, 1, 1, 3, DARK_WOOD).rect(5, 1, 5, 1, DARK_WOOD).outline(INK); for (const [x, y] of [[4, 6], [7, 5], [10, 7], [5, 9], [8, 9], [11, 10], [6, 12], [9, 12]]) g.rect(x, y, 2, 1, WHITE).rect(x, y, 1, 2, WHITE); }],
  lion: [22, 18, (g) => {
    g.rect(4, 8, 9, 6, GOLD).rect(4, 14, 2, 3, GOLD).rect(11, 14, 2, 3, GOLD).rect(1, 5, 2, 6, GOLD).rect(1, 3, 2, 2, DARK_WOOD).ellipse(15, 7, 5.6, 5.6, DARK_GOLD).outline(INK);
    g.rect(12, 4, 7, 7, GOLD).rect(13, 6, 1, 2, INK).rect(17, 6, 1, 2, INK).rect(15, 8, 1, 1, INK).rect(14, 9, 3, 1, WHITE);
  }],
} satisfies Record<string, Thing>;
