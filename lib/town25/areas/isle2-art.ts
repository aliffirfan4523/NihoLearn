/** Pictures of Coral Isles (east): white walls, red tiles, the sea. And the five new people who live there. */
import { BLUE, COCOA, CORAL, CREAM, DARK_CORAL, DARK_WOOD, DEEP_PINK, GOLD, INK, LIGHT_BLUE, PINK, RED, STONE, WHITE, WISTERIA, WOOD, make, type Draw } from "../rooms/api";
import { box, oval } from "../rooms/places-kit";
import { SEA, SEA_DEEP, SEA_PALE, TILE, TILE_DARK, TILE_LIGHT } from "./isle2-kit";

/** A tiled roof from y to y + high, narrow at the top. */
function roof(r: Draw, cx: number, y: number, top: number, bottom: number, high: number) {
  for (let i = 0; i < high; i++) {
    const w = Math.round(top + ((bottom - top) * i) / high), x = Math.round(cx - w / 2);
    r(x, y + i, w, 1, i % 4 === 3 ? TILE_DARK : TILE);
    for (let k = x + 3; k < x + w - 2; k += 7) if (i % 4 !== 3) r(k, y + i, 2, 1, TILE_LIGHT);
    r(x, y + i, 1, 1, INK); r(x + w - 1, y + i, 1, 1, INK);
  }
  r(Math.round(cx - top / 2), y - 2, top, 3, "#FFF6E4"); r(Math.round(cx - bottom / 2), y + high, bottom, 2, INK);
}

const PRODUCE = [["#4F7BD9", "#9DB9F2"], [RED, CORAL], ["#FFB938", "#FFE9A8"], [WISTERIA, "#DCCEFC"], [DEEP_PINK, PINK]];
/** One wing of the covered market: a long tiled roof on posts, with full stalls under it. */
export const marketWing = (w: number) => make(w, 88, (g, r) => {
  r(4, 34, w - 8, 54, "#C9A06E"); r(4, 34, w - 8, 8, "rgba(42,28,24,.35)");
  for (let x = 14, i = 0; x < w - 46; x += 52, i++) {
    box(r, x, 62, 44, 22, WOOD); r(x + 1, 74, 42, 1, DARK_WOOD);
    const [a, b] = PRODUCE[(i + (w % 3)) % 5];
    box(r, x + 2, 54, 40, 11, CREAM);
    for (let k = 0; k < 12; k++) { const px = x + 6 + (k % 6) * 6 + (k > 5 ? 3 : 0), py = k > 5 ? 55 : 60; oval(g, px, py, 3.4, 3, INK); oval(g, px, py, 2.6, 2.2, k % 3 ? a : b); }
    box(r, x + 12, 42, 20, 9, WHITE); r(x + 15, 45, 14, 1, INK); r(x + 17, 48, 10, 1, RED);
  }
  for (let x = 2; x < w - 4; x += Math.floor((w - 8) / 4)) { r(x, 30, 5, 58, INK); r(x + 1, 30, 3, 57, DARK_WOOD); }
  roof(r, w / 2, 3, w - 24, w, 28);
  for (let x = 10; x < w - 10; x += 26) { r(x + 2, 33, 1, 4, INK); box(r, x, 36, 6, 8, (x / 26) % 2 > 1 ? GOLD : CORAL); }
});

/** The gate of the market: the landmark of the north. */
export const marketGate = () => make(100, 122, (g, r) => {
  box(r, 8, 44, 84, 78, CREAM);
  for (const x of [8, 82]) box(r, x, 44, 10, 78, TILE);
  r(30, 76, 40, 46, INK); r(32, 78, 36, 44, COCOA); for (let x = 33; x < 66; x += 9) { r(x, 78, 8, 20, SEA); r(x + 3, 84, 2, 2, WHITE); }
  box(r, 16, 52, 68, 18, "#2378C4"); g.fillStyle = WHITE; g.font = "900 9px 'Zen Kaku Gothic New',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("しおさい いちば", 50, 61.5);
  roof(r, 50, 26, 66, 100, 18);
  box(r, 32, 14, 36, 13, CREAM); roof(r, 50, 6, 20, 48, 9);
  oval(g, 50, 20, 9, 4, INK); oval(g, 49, 20, 8, 3, CORAL); r(57, 17, 3, 7, INK); r(45, 19, 1, 1, INK);
  r(49, 0, 2, 5, GOLD);
});

/** The aquarium: a long blue hall with a whale shark on its front. The landmark of the south. */
export const aquarium = () => make(216, 140, (g, r) => {
  box(r, 6, 52, 204, 88, "#FFF6E4");
  for (let x = 16; x < 196; x += 30) { if (x > 66 && x < 130) continue; box(r, x, 100, 20, 28, SEA); r(x + 2, 103, 3, 10, WHITE); r(x + 1, 114, 18, 1, SEA_DEEP); }
  // The great arched front.
  oval(g, 108, 62, 74, 56, INK); oval(g, 108, 62, 72, 54, SEA_DEEP); oval(g, 108, 62, 64, 46, SEA);
  r(34, 62, 148, 36, INK); r(36, 62, 144, 34, SEA_DEEP);
  // The whale shark.
  oval(g, 104, 46, 50, 19, INK); oval(g, 104, 46, 49, 18, "#2F4E8C"); oval(g, 112, 55, 34, 6, "#DCEBFF");
  g.fillStyle = "#2F4E8C"; g.beginPath(); g.moveTo(62, 46); g.lineTo(38, 26); g.lineTo(48, 48); g.lineTo(40, 66); g.closePath(); g.fill();
  r(100, 22, 12, 10, "#2F4E8C"); r(104, 18, 6, 5, "#2F4E8C");
  for (let i = 0; i < 34; i++) r(70 + ((i * 19) % 72), 35 + ((i * 7) % 17), 2, 2, WHITE);
  r(142, 42, 3, 3, INK); r(146, 50, 8, 1, INK);
  box(r, 46, 72, 124, 18, CREAM); g.fillStyle = INK; g.font = "900 9px 'Zen Kaku Gothic New',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("くじらみさき すいぞくかん", 108, 81.5);
  box(r, 88, 100, 40, 40, "#1B3E78"); r(107, 101, 2, 39, SEA_PALE); r(92, 106, 10, 14, SEA); r(114, 106, 10, 14, SEA);
  roof(r, 30, 40, 26, 58, 16); roof(r, 186, 40, 26, 58, 16);
});

export const capeLighthouse = () => make(46, 122, (_, r) => {
  r(22, 0, 3, 7, INK); roof(r, 23, 8, 8, 28, 9); box(r, 12, 17, 22, 18, GOLD); r(17, 19, 12, 13, WHITE); r(22, 18, 1, 16, INK); box(r, 6, 34, 34, 7, INK);
  for (let x = 8; x < 40; x += 5) r(x, 29, 1, 5, INK);
  for (let y = 41; y < 120; y++) { const grow = Math.floor((y - 41) / 13); r(12 - grow, y, 22 + grow * 2, 1, INK); r(13 - grow, y, 20 + grow * 2, 1, WHITE); r(13 - grow, y, 4, 1, "#DCE8F8"); }
  r(10, 118, 26, 3, INK); box(r, 16, 101, 14, 21, TILE); r(26, 112, 2, 2, GOLD); box(r, 19, 60, 8, 9, SEA_PALE); box(r, 19, 80, 8, 9, SEA_PALE);
});

/** A white home with a red roof and a little guardian on top. */
export const home = () => make(72, 66, (g, r) => {
  box(r, 6, 30, 60, 36, "#FFF6E4"); box(r, 40, 42, 16, 24, DARK_WOOD); r(47, 43, 2, 22, COCOA); box(r, 13, 42, 20, 13, SEA_PALE); r(22, 43, 2, 11, WOOD); box(r, 12, 55, 22, 4, WOOD);
  for (let x = 14; x < 32; x += 5) r(x, 53, 3, 3, x % 2 ? DEEP_PINK : CORAL);
  roof(r, 36, 8, 36, 72, 22);
  oval(g, 36, 7, 5, 4.5, INK); oval(g, 36, 7, 4, 3.5, CORAL); r(34, 5, 1, 2, INK); r(38, 5, 1, 2, INK); r(34, 9, 5, 1, CREAM);
});

/** A food cart with a striped awning. `kind` picks what is on it. */
export const stall = (kind: number) => make(52, 46, (g, r) => {
  r(4, 12, 3, 30, INK); r(45, 12, 3, 30, INK);
  box(r, 3, 28, 46, 14, WOOD); r(4, 35, 44, 1, DARK_WOOD);
  for (let i = 0; i < 6; i++) { const x = 8 + i * 7; if (kind === 0) { box(r, x, 19, 6, 10, ["#FFB938", CORAL, WISTERIA][i % 3]); r(x + 2, 16, 2, 3, WHITE); } else if (kind === 1) { oval(g, x + 3, 25, 4, 4, INK); oval(g, x + 3, 25, 3, 3, GOLD); r(x + 2, 23, 1, 1, CREAM); } else { oval(g, x + 3, 25, 4, 3.5, INK); oval(g, x + 3, 25, 3, 2.5, i % 2 ? PINK : WHITE); } }
  box(r, 1, 2, 50, 12, kind === 1 ? TILE : SEA);
  for (let x = 4; x < 48; x += 10) r(x, 3, 5, 10, WHITE);
  for (let x = 1; x < 50; x += 7) { r(x, 14, 6, 2, INK); r(x + 1, 13, 4, 2, kind === 1 ? TILE : SEA); }
  oval(g, 10, 43, 4, 3, INK); oval(g, 42, 43, 4, 3, INK);
});

/** The arch over the food street: two posts outside the road and a board between. */
export const arch = () => make(58, 62, (g, r) => {
  for (const x of [1, 50]) { r(x, 16, 7, 46, INK); r(x + 1, 16, 5, 45, TILE); r(x + 1, 16, 1, 45, TILE_LIGHT); }
  box(r, 0, 8, 58, 14, CREAM); roof(r, 29, 2, 44, 58, 5);
  g.fillStyle = INK; g.font = "900 8px 'Zen Kaku Gothic New',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("うみどおり", 29, 15.5);
});

export const hibiscus = () => make(30, 24, (g, r) => {
  oval(g, 15, 15, 14, 9, INK); oval(g, 15, 15, 13, 8, "#6C4F9E"); for (let i = 0; i < 9; i++) r(5 + ((i * 11) % 20), 9 + ((i * 7) % 11), 2, 2, "#8D70D6");
  for (const [x, y] of [[8, 11], [21, 9], [15, 18], [23, 17]]) { oval(g, x, y, 4, 4, INK); oval(g, x, y, 3, 3, RED); r(x, y - 1, 1, 2, GOLD); }
});
export const flags = (w: number) => make(w, 40, (_, r) => {
  for (const x of [1, w - 4]) r(x, 2, 3, 38, DARK_WOOD);
  for (let x = 2; x < w - 2; x++) r(x, 5 + Math.round(Math.sin((x / w) * Math.PI) * 6), 1, 1, INK);
  for (let x = 10, i = 0; x < w - 10; x += 11, i++) { const y = 6 + Math.round(Math.sin((x / w) * Math.PI) * 6); for (let k = 0; k < 7; k++) r(x + k / 2, y + k, 7 - k, 1, [CORAL, SEA, GOLD, DEEP_PINK, WHITE][i % 5]); }
});
export const bench = () => make(30, 15, (_, r) => { box(r, 0, 0, 30, 6, SEA); box(r, 0, 6, 30, 5, WOOD); r(3, 11, 3, 4, INK); r(24, 11, 3, 4, INK); });
export const boat = (stripe: string) => make(56, 30, (g, r) => {
  oval(g, 28, 22, 27, 7, INK); oval(g, 28, 21, 25, 5.5, WHITE); r(5, 21, 46, 2, stripe); box(r, 18, 9, 20, 11, CREAM); r(21, 12, 5, 5, SEA); r(30, 12, 5, 5, SEA); box(r, 16, 6, 24, 4, TILE); r(44, 0, 1, 18, INK); r(45, 1, 8, 5, stripe);
});
/** A striped glass float and rope on a post, for the pier. */
export const post = () => make(10, 20, (g, r) => { box(r, 2, 6, 6, 14, DARK_WOOD); oval(g, 5, 4, 4, 4, INK); oval(g, 5, 4, 3, 3, SEA_PALE); r(3, 2, 1, 1, WHITE); r(2, 10, 6, 2, "#E8C9A0"); });
export const rock = () => make(34, 20, (g) => { oval(g, 12, 13, 11, 7, INK); oval(g, 12, 13, 10, 6, "#C9BCC0"); oval(g, 24, 11, 9, 8, INK); oval(g, 24, 11, 8, 7, STONE); oval(g, 22, 8, 3, 2, "#E4D5CA"); });
export const whaleStatue = () => make(56, 44, (g, r) => {
  box(r, 10, 32, 36, 12, STONE); oval(g, 27, 21, 24, 12, INK); oval(g, 27, 21, 23, 11, SEA_DEEP); oval(g, 30, 27, 17, 4, WHITE);
  r(47, 8, 5, 14, INK); r(44, 6, 11, 5, INK); r(48, 9, 3, 12, SEA_DEEP); r(45, 7, 9, 3, SEA_DEEP); r(11, 18, 3, 3, INK);
  r(18, 4, 2, 7, SEA_PALE); r(14, 2, 4, 3, SEA_PALE); r(20, 2, 4, 3, SEA_PALE);
});

/* ── The new people ── */
interface Body { hair: string; skin: string; top: string; low: string; shoe?: string; extra?: (r: Draw) => void }
const body = ({ hair, skin, top, low, shoe = COCOA, extra }: Body) => () => make(14, 25, (_, r) => {
  r(3, 0, 8, 2, INK); r(2, 1, 10, 9, INK); r(3, 1, 8, 4, hair); r(3, 4, 8, 6, skin); r(3, 4, 2, 2, hair); r(9, 4, 2, 2, hair);
  r(5, 6, 1, 2, INK); r(8, 6, 1, 2, INK); r(6, 9, 2, 1, "#B0554A"); r(4, 8, 1, 1, "#FF9C86"); r(9, 8, 1, 1, "#FF9C86");
  box(r, 2, 10, 10, 9, top); r(1, 11, 2, 7, INK); r(11, 11, 2, 7, INK); r(1, 11, 1, 5, top); r(12, 11, 1, 5, top); r(1, 16, 1, 2, skin); r(12, 16, 1, 2, skin);
  r(3, 18, 8, 5, INK); r(4, 18, 6, 4, low); r(6, 20, 2, 3, INK); r(3, 23, 3, 2, shoe); r(8, 23, 3, 2, shoe);
  extra?.(r);
});
/** The fish seller: a sun-red headscarf and a blue apron. */
export const drawFumi = body({ hair: "#B8ADB0", skin: "#E8A878", top: WHITE, low: "#4B4470", extra: (r) => { r(2, 0, 10, 4, RED); r(11, 3, 3, 3, RED); r(4, 1, 2, 1, WHITE); r(9, 2, 1, 1, WHITE); r(4, 12, 6, 8, BLUE); r(5, 15, 4, 2, LIGHT_BLUE); } });
/** The young man who fries: a white towel round his head. */
export const drawKai = body({ hair: "#2F2638", skin: "#D9925F", top: CORAL, low: "#6E4636", shoe: TILE, extra: (r) => { r(2, 2, 10, 2, WHITE); r(12, 3, 2, 3, WHITE); r(6, 12, 2, 2, WHITE); r(5, 13, 4, 1, WHITE); r(4, 16, 6, 1, DARK_CORAL); } });
/** The keeper from the aquarium: a blue wetsuit jacket and a ponytail. */
export const drawMio = body({ hair: "#4B2A20", skin: "#FFD9B8", top: SEA_DEEP, low: "#2F2638", shoe: "#2F4E9C", extra: (r) => { r(11, 1, 3, 4, "#4B2A20"); r(12, 4, 2, 5, "#4B2A20"); r(6, 10, 2, 8, SEA_PALE); r(8, 12, 2, 2, GOLD); } });
/** The old lighthouse keeper: a captain's cap and a white beard. */
export const drawGen = body({ hair: "#E4DCE4", skin: "#E0A882", top: "#2F4E9C", low: STONE, extra: (r) => { r(2, 0, 10, 3, WHITE); r(2, 3, 10, 1, INK); r(6, 1, 2, 1, GOLD); r(3, 8, 8, 4, "#F4F0F4"); r(5, 12, 4, 1, "#F4F0F4"); r(6, 9, 2, 1, "#B0554A"); r(4, 14, 1, 1, GOLD); r(4, 16, 1, 1, GOLD); } });
/** A little girl with a straw hat and a pink dress. */
export const drawNagi = () => make(14, 25, (_, r) => {
  r(4, 3, 6, 2, INK); r(4, 4, 6, 2, "#FFD98A"); r(1, 6, 12, 2, INK); r(2, 6, 10, 1, "#FFD98A"); r(4, 5, 6, 1, RED);
  r(2, 8, 10, 7, INK); r(3, 8, 8, 2, "#5A2F20"); r(3, 9, 8, 5, "#F0B890"); r(5, 10, 1, 2, INK); r(8, 10, 1, 2, INK); r(6, 13, 2, 1, "#B0554A");
  r(4, 14, 6, 3, DEEP_PINK); r(3, 17, 8, 3, DEEP_PINK); r(2, 20, 10, 2, DEEP_PINK); r(2, 22, 10, 1, INK); r(3, 15, 1, 5, "#F0B890"); r(10, 15, 1, 5, "#F0B890"); r(6, 17, 2, 1, WHITE);
  r(4, 23, 2, 2, TILE); r(8, 23, 2, 2, TILE);
});
