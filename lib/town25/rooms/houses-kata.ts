/** Katakana City: fifteen houses. */
import type { RoomMaker } from "./api";
import {
  barrel, bottles, box, chair, clothTable, COCOA, CORAL, counter, crate, CREAM, DARK_CORAL, DARK_GOLD, DARK_WISTERIA, DARK_WOOD, DEEP_PINK,
  dot, GOLD, house, INK, L, LIGHT_BLUE, LILAC, noren, noticeBoard, oval, pic, PINK, read, RED, register, rug, shelves, shuffled, sign,
  STONE, stool, table, vase, WHITE, window_, WISTERIA, WOOD, BLUE, COLOURS, type Step,
} from "./houses-kit";

/* ── Drawings ── */
const clothesRack = (cs: string[]) => pic(cs.length * 13 + 8, 34, (r) => {
  const w = cs.length * 13 + 8;
  r(0, 2, w, 2, INK); r(1, 3, 2, 31, STONE); r(w - 3, 3, 2, 31, STONE);
  cs.forEach((c, i) => { const x = 5 + i * 13; r(x + 5, 4, 1, 3, INK); box(r, x + 1, 7, 9, 17, c); box(r, x - 1, 7, 4, 8, c); box(r, x + 8, 7, 4, 8, c); r(x + 4, 8, 3, 2, WHITE); });
});
const fitting = (open: boolean) => pic(36, 46, (r) => {
  box(r, 0, 0, 36, 46, DARK_WOOD); r(3, 4, 30, 40, "#5B4A8C"); r(2, 3, 32, 2, GOLD);
  if (open) { r(3, 5, 8, 39, CORAL); r(25, 5, 8, 39, CORAL); } else for (let x = 3; x < 33; x += 6) { r(x, 5, 5, 39, CORAL); r(x + 4, 5, 1, 39, DARK_CORAL); }
});
const mirror = () => pic(20, 38, (r) => { box(r, 0, 0, 20, 36, GOLD); r(3, 3, 14, 30, "#CFE0FA"); r(5, 5, 3, 10, WHITE); r(4, 36, 3, 2, INK); r(13, 36, 3, 2, INK); });
const cakeCase = () => pic(100, 28, (r, g) => {
  box(r, 0, 0, 100, 28, WHITE); r(2, 2, 96, 18, "#E6DDF8");
  for (let i = 0, x = 6; x < 88; x += 18, i++) { box(r, x, 9, 14, 9, ["#FFF3DC", PINK, "#C08A5A", "#FFD98A", WHITE][i % 5]); r(x + 1, 12, 12, 1, [RED, WHITE, CREAM, DARK_WOOD, DEEP_PINK][i % 5]); dot(g, x + 7, 8, 2.6, 2.6, RED); }
  r(1, 21, 98, 6, DEEP_PINK); for (let x = 5; x < 94; x += 8) r(x, 23, 4, 2, WHITE);
});
const bigCake = (candles: number) => pic(34, 30, (r, g) => {
  dot(g, 17, 27, 17, 3, STONE); box(r, 3, 15, 28, 12, CREAM); r(4, 18, 26, 2, PINK); box(r, 8, 8, 18, 8, WHITE);
  for (let i = 0; i < candles; i++) { const x = 11 + i * (12 / Math.max(1, candles - 1)); r(x, 3, 1, 6, BLUE); r(x, 1, 1, 2, GOLD); }
});
const freezer = () => pic(108, 26, (r, g) => {
  box(r, 0, 0, 108, 26, LIGHT_BLUE);
  [PINK, "#FFF3DC", DARK_WOOD, GOLD, WISTERIA, DEEP_PINK].forEach((c, i) => { box(r, 5 + i * 17, 3, 15, 12, STONE); dot(g, 12.5 + i * 17, 8, 6, 4, c); });
  r(1, 17, 106, 8, WHITE); for (let x = 4; x < 104; x += 10) r(x, 19, 5, 4, CORAL);
});
const cone = () => pic(24, 44, (r, g) => { for (let j = 0; j < 20; j++) r(12 - (10 - j / 2), 22 + j, 20 - j, 1, j % 4 ? WOOD : DARK_WOOD); dot(g, 12, 18, 11, 8, PINK); dot(g, 12, 10, 8, 7, CREAM); dot(g, 12, 4, 3, 3, RED); });
const booth = (c: string) => pic(20, 34, (r) => { box(r, 0, 0, 20, 34, c); r(3, 3, 14, 16, DARK_CORAL); box(r, 0, 20, 20, 9, c); r(9, 4, 2, 14, INK); });
const grill = () => pic(52, 24, (r) => { box(r, 0, 6, 52, 18, STONE); box(r, 2, 1, 48, 8, COCOA); for (let x = 6; x < 46; x += 5) r(x, 2, 1, 6, STONE); box(r, 8, 2, 12, 6, DARK_CORAL); box(r, 28, 2, 12, 6, DARK_CORAL); for (let x = 6; x < 48; x += 9) r(x, 14, 4, 4, INK); });
const net = () => pic(130, 18, (r) => { r(0, 0, 3, 18, INK); r(127, 0, 3, 18, INK); r(2, 2, 126, 2, WHITE); r(2, 1, 126, 1, INK); for (let x = 4; x < 127; x += 5) r(x, 4, 1, 10, COCOA); for (let y = 6; y < 14; y += 4) r(2, y, 126, 1, COCOA); r(64, 3, 2, 12, WHITE); });
const court = () => pic(164, 108, (r) => { r(0, 0, 164, 108, "#D9553A"); for (const [x, y, w, h] of [[6, 6, 152, 2], [6, 100, 152, 2], [6, 6, 2, 96], [156, 6, 2, 96], [6, 30, 152, 1], [6, 76, 152, 1], [81, 30, 2, 46]] as const) r(x, y, w, h, WHITE); });
const rackets = () => pic(84, 32, (r, g) => { box(r, 0, 0, 84, 32, WOOD); for (let i = 0; i < 5; i++) { const x = 11 + i * 15; dot(g, x, 11, 6, 9, COLOURS[i % 5]); oval(g, x, 11, 4, 6.5, CREAM); for (let k = -3; k < 5; k += 3) r(x + k, 6, 1, 11, STONE); r(x - 1, 20, 3, 10, DARK_WOOD); } });
const espresso = () => pic(34, 26, (r, g) => { box(r, 0, 4, 34, 22, STONE); r(2, 0, 30, 5, DARK_WISTERIA); r(5, 9, 9, 3, INK); r(20, 9, 9, 3, INK); box(r, 6, 17, 7, 8, WHITE); box(r, 21, 17, 7, 8, WHITE); dot(g, 17, 9, 3, 3, RED); });
const phoneTable = (c: string) => pic(46, 24, (r) => { box(r, 0, 8, 46, 6, WHITE); for (const x of [3, 39]) box(r, x, 13, 4, 11, STONE); for (let i = 0; i < 3; i++) { box(r, 5 + i * 13, 0, 9, 14, INK); r(6 + i * 13, 2, 7, 9, [c, LIGHT_BLUE, PINK][i]); r(8 + i * 13, 12, 3, 1, STONE); } });
const bigPhone = () => pic(34, 58, (r) => { box(r, 2, 0, 30, 56, INK); r(4, 5, 26, 44, LIGHT_BLUE); for (let y = 10; y < 40; y += 10) for (let x = 7; x < 28; x += 8) box(r, x, y, 6, 6, COLOURS[(x + y) % 5]); r(12, 2, 10, 1, STONE); r(14, 51, 6, 3, STONE); r(8, 56, 18, 2, DARK_WOOD); });
const car = (c: string) => pic(84, 40, (r, g) => {
  box(r, 16, 2, 46, 18, c); r(21, 6, 17, 10, LIGHT_BLUE); r(41, 6, 17, 10, LIGHT_BLUE); box(r, 2, 16, 80, 18, c); r(4, 19, 5, 4, GOLD); r(75, 19, 5, 4, RED);
  for (const x of [20, 64]) { dot(g, x, 33, 9, 7, COCOA); dot(g, x, 33, 4, 3, STONE); }
});
const lift = () => pic(92, 16, (r) => { box(r, 0, 0, 92, 5, GOLD); for (let x = 4; x < 88; x += 10) r(x, 1, 5, 3, INK); box(r, 8, 4, 8, 12, STONE); box(r, 76, 4, 8, 12, STONE); });
const tyres = (n: number) => pic(26, n * 7 + 6, (r, g) => { for (let i = n - 1; i >= 0; i--) { dot(g, 13, i * 7 + 8, 13, 6, COCOA); oval(g, 13, i * 7 + 6, 6, 2.5, STONE); r(4, i * 7 + 10, 18, 1, INK); } });
const toolWall = () => pic(64, 34, (r, g) => { box(r, 0, 0, 64, 34, "#E9CB8E"); for (const x of [6, 14]) { r(x, 7, 3, 20, STONE); dot(g, x + 1.5, 7, 4, 4, STONE); r(x + 1, 3, 1, 3, "#E9CB8E"); } r(24, 8, 3, 20, DARK_WOOD); box(r, 20, 5, 11, 7, STONE); for (let y = 6; y < 30; y += 8) box(r, 38, y, 20, 5, [RED, BLUE, GOLD][y % 3]); });
const lifts = () => pic(52, 48, (r) => { box(r, 0, 0, 52, 48, GOLD); for (const x of [4, 27]) { box(r, x, 8, 21, 40, STONE); r(x + 10, 9, 1, 38, INK); } box(r, 18, 1, 16, 6, INK); r(22, 3, 3, 2, CORAL); r(28, 3, 3, 2, CREAM); });
const hotelBed = () => pic(46, 30, (r) => { box(r, 0, 0, 46, 10, DARK_WOOD); box(r, 2, 6, 42, 24, WHITE); box(r, 8, 8, 30, 7, CREAM); box(r, 2, 16, 42, 13, DARK_WISTERIA); r(3, 18, 40, 2, GOLD); });
const keyRack = () => pic(52, 28, (r) => { box(r, 0, 0, 52, 28, DARK_WOOD); for (let y = 4; y < 24; y += 11) for (let x = 4; x < 46; x += 11) { box(r, x, y, 9, 9, COCOA); r(x + 3, y + 2, 3, 3, GOLD); r(x + 4, y + 4, 1, 4, GOLD); } });
const cart = () => pic(34, 40, (r, g) => { r(2, 2, 2, 32, GOLD); r(30, 2, 2, 32, GOLD); r(2, 2, 30, 2, GOLD); box(r, 1, 30, 32, 4, GOLD); box(r, 6, 17, 22, 13, RED); box(r, 9, 9, 16, 9, BLUE); r(13, 6, 8, 3, INK); dot(g, 7, 37, 3, 3, COCOA); dot(g, 27, 37, 3, 3, COCOA); });
const skyWindow = () => pic(232, 46, (r, g) => {
  box(r, 0, 0, 232, 46, DARK_WISTERIA); r(3, 3, 226, 40, LIGHT_BLUE);
  for (const [x, y] of [[20, 9], [96, 14], [170, 8]]) { r(x, y, 18, 4, WHITE); r(x + 4, y - 3, 9, 3, WHITE); }
  oval(g, 56, 44, 40, 18, WISTERIA); r(50, 27, 12, 5, WHITE); // a far mountain
  for (let x = 90, i = 0; x < 224; x += 11, i++) { const hh = 7 + ((i * 7) % 15); box(r, x, 43 - hh, 10, hh, [CORAL, CREAM, PINK, STONE, GOLD][i % 5]); r(x + 3, 46 - hh, 2, 2, INK); }
  for (let x = 58; x < 232; x += 58) r(x, 2, 3, 42, DARK_WISTERIA);
});
const scope = () => pic(22, 30, (r) => { box(r, 2, 3, 18, 8, RED); r(19, 1, 3, 12, INK); r(0, 5, 3, 4, INK); r(9, 11, 3, 14, STONE); box(r, 3, 24, 16, 6, STONE); });
const guitarWall = () => pic(96, 40, (r, g) => { r(0, 2, 96, 3, DARK_WOOD); [CORAL, DARK_WISTERIA, GOLD, RED].forEach((c, i) => { const x = 12 + i * 24; r(x - 1, 4, 3, 18, DARK_WOOD); r(x - 2, 3, 5, 4, COCOA); dot(g, x, 23, 6, 5, c); dot(g, x, 31, 9, 8, c); dot(g, x, 28, 2, 2, COCOA); r(x, 6, 1, 26, CREAM); }); });
const amp = () => pic(30, 28, (r, g) => { box(r, 0, 0, 30, 28, COCOA); r(2, 2, 26, 6, STONE); for (let x = 5; x < 26; x += 5) r(x, 3, 3, 3, INK); dot(g, 15, 18, 9, 8, INK); dot(g, 15, 18, 4, 4, STONE); });
const drums = () => pic(56, 38, (r, g) => { for (const x of [6, 50]) { r(x, 8, 1, 28, STONE); oval(g, x, 8, 8, 2, GOLD); } dot(g, 28, 26, 13, 12, RED); dot(g, 28, 26, 8, 8, CREAM); for (const x of [14, 42]) { box(r, x - 7, 12, 14, 9, BLUE); r(x - 6, 13, 12, 2, WHITE); r(x, 21, 1, 14, STONE); } });
const onAir = (lit: boolean) => sign("ON AIR", lit ? RED : STONE, WHITE);
const mic = () => pic(16, 22, (r, g) => { dot(g, 8, 6, 5, 6, STONE); r(7, 12, 2, 7, INK); box(r, 2, 18, 12, 4, COCOA); });
const doorPic = (c: string, mark = "") => pic(26, 46, (r, g) => {
  box(r, 0, 0, 26, 46, DARK_WOOD); box(r, 3, 3, 20, 43, c); box(r, 6, 7, 14, 13, c); box(r, 6, 27, 14, 13, c); r(18, 23, 3, 3, GOLD);
  if (mark) { r(7, 9, 12, 9, CREAM); g.fillStyle = INK; g.font = "900 7px 'Zen Kaku Gothic New',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(mark, 13, 14); }
});
const bunches = () => pic(92, 30, (r, g) => { r(0, 2, 92, 3, DARK_WOOD); for (let x = 10; x < 90; x += 18) { r(x, 4, 1, 7, INK); for (let k = -2; k <= 2; k++) { r(x + k * 3 - 1, 11 + Math.abs(k), 4, 13 - Math.abs(k) * 2, INK); r(x + k * 3, 12 + Math.abs(k), 2, 11 - Math.abs(k) * 2, GOLD); } dot(g, x, 11, 4, 3, DARK_GOLD); } });
const oven = () => pic(44, 36, (r) => { box(r, 0, 0, 44, 36, DARK_CORAL); for (let y = 4; y < 34; y += 8) for (let x = (y % 16 ? 2 : 6); x < 40; x += 10) r(x, y, 7, 1, CORAL); box(r, 9, 14, 26, 16, COCOA); r(12, 24, 20, 4, GOLD); r(15, 21, 5, 4, RED); r(25, 20, 4, 5, GOLD); });
const breadShelf = () => pic(64, 40, (r, g) => { box(r, 0, 0, 64, 40, WOOD); for (let y = 11, k = 0; y < 40; y += 13, k++) { r(1, y, 62, 2, DARK_WOOD); for (let x = 10, i = 0; x < 60; x += 15, i++) { dot(g, x, y - 4, 6, 5, [GOLD, "#C9802C", "#FFD98A"][(i + k) % 3]); r(x - 3, y - 6, 2, 1, CREAM); r(x + 1, y - 5, 2, 1, DARK_GOLD); } } });
const trays = () => pic(24, 16, (r) => { for (let y = 8; y > 0; y -= 3) box(r, 0, y, 24, 5, "#E9B588"); r(5, 0, 14, 2, STONE); r(5, 2, 2, 3, STONE); });

/* ── The houses ── */
const wear: RoomMaker = (game) => {
  const h = house(game, "wear", { w: 264, h: 196, floor: ["#E4ECFA", "#D6E0F5"], wall: "#FFFFFF", host: { name: "てんいん (shop assistant)", x: 158, y: 126, at: [158, 146], hello: L("いらっしゃいませ。しちゃく できます_よ。", "Welcome. You can try things on.") } });
  h.flat(sign("スポーツ ウエア", "#4F7BD9", "#FFFFFF"), 108, 24);
  h.lettersBoard(108);
  h.flat(clothesRack([RED, BLUE, GOLD]), 46, 50);
  const stall = fitting(false), opened = fitting(true);
  const cur = h.put(stall, 228, 92, [34, 12]);
  h.solid(mirror(), 192, 92, 8);
  h.solid(clothesRack([DARK_WISTERIA, CORAL, WHITE]), 48, 100, 8);
  h.solid(clothesRack([PINK, LIGHT_BLUE, GOLD]), 48, 150, 8);
  h.word(0, 112, 100);
  h.word(1, 40, 184);
  h.word(2, 220, 170);
  h.solid(counter(46, WHITE, BLUE), 158, 134);
  h.on(register(), 168, 134, 16);
  h.flat(rug(48, 30, LILAC, DARK_WISTERIA), 210, 122);
  const fit = () => {
    let size = "エム", colour = "あお";
    h.run([
      h.choose(L("サイズ_は？", "What size?"), ["エス|esu, small", "エム|emu, medium", "エル|eru, large"], (t) => (size = t)),
      h.choose(L("いろ_は どれ_に します_か。", "Which colour?"), ["あか|aka, red", "あお|ao, blue", "しろ|shiro, white"], (t) => (colour = t)),
      h.one(
        h.ask("しちゃくしつ_の まえ_で、なん_と いいます_か。", "In front of the fitting room, what do you ask?", "しちゃくしても いいですか|shichaku shite mo ii desu ka, may I try it on?", "たべても いいですか|tabete mo ii desu ka, may I eat it?", "かえっても いいですか|kaette mo ii desu ka, may I go home?"),
        h.ask("ふく_が おおきい_です。なん_と いいます_か。", "It is too big. What do you say?", "ちいさいの ありますか|chiisai no arimasu ka, do you have a smaller one?", "おおきいの ありますか|ookii no arimasu ka, do you have a bigger one?", "あまいの ありますか|amai no arimasu ka, do you have a sweet one?"),
        h.ask("ねだん_を ききます。なん_と いいます_か。", "How do you ask the price?", "いくらですか|ikura desu ka, how much is it?", "いつですか|itsu desu ka, when is it?", "だれですか|dare desu ka, who is it?"),
        h.ask("あたま_に かぶる もの_は どれ？", "Which do you wear on your head?", "ぼうし|boushi, a hat", "くつした|kutsushita, socks", "てぶくろ|tebukuro, gloves"),
        h.ask("あし_に はく もの_は どれ？", "Which goes on your feet?", "くつした|kutsushita, socks", "ぼうし|boushi, a hat", "マフラー|mafuraa, a scarf"),
      ),
      () => { cur.img = opened; return h.quiz(L("どうぞ。くつ_は どう します_か。", "Go ahead. What about your shoes?"), "ぬぎます|nugimasu, I take them off", ["はきます|hakimasu, I put them on", "なげます|nagemasu, I throw them"]); },
    ], () => {
      cur.img = stall;
      h.till(900, () => {
        const item = h.ware("uea", "ウエア", "uea", "sportswear", 900, pic(16, 14, (r) => { box(r, 4, 2, 8, 12, BLUE); box(r, 0, 2, 5, 6, BLUE); box(r, 11, 2, 5, 6, BLUE); r(7, 2, 2, 3, WHITE); }));
        game.give(item.id!);
        h.reward(L(`${colour}_の ${size}サイズ_です_ね。よく にあいます！`, "Suits you very well!"), 200);
      });
    });
  };
  h.spot(228, 106, "Try on", "しちゃく", fit, { mark: 42 });
  h.host(["しちゃく", "shichaku, try on and buy (¥900)", fit]);
  return h.room;
};

const cake: RoomMaker = (game) => {
  const h = house(game, "cake", { w: 260, h: 192, floor: ["#FFE6EC", "#FFD9E2"], wall: "#FFF6E6", host: { name: "パティシエ (pastry chef)", x: 120, y: 90, at: [120, 116], hello: L("いらっしゃいませ！ケーキ_は いかが_です_か。", "Welcome! How about a cake?") } });
  h.flat(noren(70, "#F291A8", "ケーキ"), 120, 22);
  h.flat(window_(34, 28), 36, 40);
  h.word(2, 196, 44);
  h.lettersBoard(236);
  h.solid(cakeCase(), 120, 104, 14);
  h.on(register(), 160, 104, 26);
  h.word(0, 36, 100);
  h.word(1, 206, 104);
  for (const x of [58, 198]) { h.solid(table(28, WHITE), x, 156, 9); h.flat(chair(DEEP_PINK), x - 24, 158); h.flat(chair(DEEP_PINK), x + 24, 158); }
  const big = h.put(bigCake(3), 232, 122, [30, 8]);
  h.solid(vase(), 18, 186, 6);
  const slice = h.ware("keeki", "ケーキ", "keeki", "a slice of cake", 420, pic(14, 13, (r) => { box(r, 1, 4, 12, 9, CREAM); r(2, 8, 10, 1, PINK); r(5, 0, 4, 4, RED); }));
  const cocoa = h.ware("kokoa", "ココア", "kokoa", "cocoa", 300, pic(12, 11, (r) => { box(r, 1, 2, 9, 9, WHITE); r(3, 3, 5, 3, DARK_WOOD); r(10, 4, 2, 4, INK); }));
  const birthday = () => {
    let candles = 3;
    h.run([
      h.choose(L("たんじょうび_の ケーキ_ですね。おおきさ_は？", "A birthday cake! What size?"), ["ちいさい|chiisai, small", "おおきい|ookii, big"]),
      h.choose(L("ろうそく_は なんぼん_ですか。", "How many candles?"), ["いっぽん|ippon, one", "さんぼん|sanbon, three", "ごほん|gohon, five"], (t) => { candles = t === "いっぽん" ? 1 : t === "ごほん" ? 5 : 3; big.img = bigCake(candles); }),
      h.one(
        h.ask("「おたんじょうび おめでとう」_と いわれました。なん_と いいます_か。", "Someone says happy birthday. What do you reply?", "ありがとう|arigatou, thank you", "ごめんなさい|gomen nasai, sorry", "いってきます|ittekimasu, I'm off"),
        h.ask("ろうそく_の ひ_を どう します_か。", "What do you do with the candle flames?", "けします|keshimasu, blow them out", "のみます|nomimasu, drink them", "あらいます|araimasu, wash them"),
        h.ask("たんじょうび_に あげる もの_は？", "What do you give on a birthday?", "プレゼント|purezento, a present", "ゴミ|gomi, rubbish", "レシート|reshiito, a receipt"),
        h.ask("ケーキ_を きります。なに_を つかいます_か。", "What do you cut the cake with?", "ナイフ|naifu, a knife", "ストロー|sutoroo, a straw", "タオル|taoru, a towel"),
      ),
    ], () => { game.chime("bell"); h.reward(L("おめでとう ございます！ろうそく、きれい_です_ね。", "Congratulations! The candles are pretty.")); });
  };
  h.spot(232, 134, "Order", "バースデー", birthday, { mark: 92 });
  h.host(["かう", "kau, buy cake or cocoa", () => h.sell(L("どれ_に します_か。", "Which one would you like?"), [slice, cocoa])], ["たんじょうび", "tanjoubi, a birthday cake", birthday]);
  return h.room;
};

const iceCream: RoomMaker = (game) => {
  const h = house(game, "iceCream", { w: 252, h: 188, floor: ["#E4F4FF", "#D5EAFA"], wall: "#FFE6EC", host: { name: "アイスや (ice cream seller)", x: 128, y: 90, at: [128, 118], hello: L("いらっしゃいませ。どの アイス_に します_か。", "Welcome. Which ice cream?") } });
  h.flat(noren(70, "#4F7BD9", "アイス"), 128, 22);
  h.flat(sign("バニラ チョコ イチゴ", "#FFF3DC"), 204, 30);
  h.lettersBoard(46);
  h.solid(freezer(), 128, 106, 14);
  h.on(register(), 172, 106, 24);
  h.solid(cone(), 30, 100, 8);
  h.word(0, 218, 108);
  h.word(1, 40, 140);
  h.word(2, 228, 168);
  for (const x of [88, 168]) { h.solid(table(24, LIGHT_BLUE), x, 154, 9); h.flat(stool(PINK), x - 22, 156); h.flat(stool(PINK), x + 22, 156); }
  const ice = h.ware("ice", "アイス", "aisu", "ice cream", 300, pic(12, 18, (r, g) => { for (let j = 0; j < 8; j++) r(2 + j / 2, 10 + j, 8 - j, 1, WOOD); dot(g, 6, 7, 6, 5, PINK); dot(g, 6, 3, 3, 3, CREAM); }));
  const order = () => {
    let cup = "コーン", double = false, taste = "バニラ";
    h.run([
      h.choose(L("コーン_と カップ、どちら_に します_か。", "A cone or a cup?"), ["コーン|koon, a cone", "カップ|kappu, a cup"], (t) => (cup = t)),
      h.choose(L("シングル_です_か、ダブル_です_か。", "Single or double?"), ["シングル|shinguru, one scoop", "ダブル|daburu, two scoops"], (t) => (double = t === "ダブル")),
      h.choose(L("あじ_は？", "Which flavour?"), ["バニラ|banira, vanilla", "チョコ|choko, chocolate", "イチゴ|ichigo, strawberry", "まっちゃ|matcha, green tea"], (t) => (taste = t)),
      h.one(
        h.ask("スプーン_は いります_か。", "Do you need a spoon?", "はい、おねがいします|hai onegai shimasu, yes please", "はい、いってきます|hai ittekimasu, yes I'm off", "はい、おやすみ|hai oyasumi, yes good night"),
        h.ask("アイス_は どんな かんじ？", "What does ice cream feel like?", "つめたい|tsumetai, cold", "あつい|atsui, hot", "かたい|katai, hard as stone"),
        h.ask("アイス_が とけます。どう します_か。", "The ice cream is melting. What do you do?", "はやく たべる|hayaku taberu, eat it quickly", "ゆっくり ねる|yukkuri neru, have a slow sleep", "ひで あたためる|hi de atatameru, warm it on the fire"),
        h.ask("「イチゴ」_は なにいろ？", "What colour is ichigo?", "あか|aka, red", "あお|ao, blue", "くろ|kuro, black"),
      ),
    ], () => h.till(double ? 450 : 300, () => {
      game.give(ice.id!);
      h.reward(L(`${taste}_の ${cup}_です。どうぞ！`, "Here you are!"), double ? 200 : 150);
    }));
  };
  h.spot(30, 112, "Look", "コーン", () => h.say(L("おおきい コーン_でしょう？", "A big cone, isn't it?")), { mark: 54 });
  h.host(["ちゅうもん", "chuumon, order an ice cream", order]);
  return h.room;
};

const steak: RoomMaker = (game) => {
  const h = house(game, "steak", { w: 280, h: 200, floor: ["#B97F5C", "#AD7452"], wall: "#FFE3C2", host: { name: "ウエイター (waiter)", x: 186, y: 100, at: [186, 120], hello: L("いらっしゃいませ！なんめいさま_です_か。", "Welcome! How many people?") } });
  h.flat(noticeBoard(52, 30), 190, 42);
  h.flat(window_(36, 28), 140, 40);
  h.lettersBoard(246);
  h.solid(grill(), 60, 96, 14);
  h.word(2, 126, 100);
  h.solid(register(), 236, 92, 8);
  h.word(0, 246, 124, "table");
  h.word(1, 30, 126, "table");
  for (const x of [62, 218]) {
    h.solid(booth(RED), x - 30, 168, 10); h.solid(booth(RED), x + 30, 168, 10);
    h.solid(clothTable(34, WHITE, RED), x, 164, 12);
    h.on(pic(16, 7, (r, g) => { dot(g, 8, 4, 8, 3, STONE); r(4, 1, 8, 4, DARK_WOOD); r(6, 2, 2, 1, CORAL); }), x, 164, 14);
  }
  // Steam over the grill.
  h.room.draw = (g, t) => { g.fillStyle = "rgba(255,255,255,.7)"; for (let i = 0; i < 3; i++) { const up = (t * 9 + i * 7) % 16; g.fillRect(46 + i * 13 + Math.round(Math.sin(t * 2 + i) * 2), 68 - up, 3, 3); } };
  let ordered = 0;
  h.room.leave = () => {
    if (!ordered) return true;
    h.say(L("ステーキ_が さめます_よ。たべて ください。", "Your steak is getting cold. Please eat it."));
    return false;
  };
  const order = () => {
    if (ordered) return h.say(L("ステーキ_は テーブル_に あります。", "Your steak is on the table."));
    if (game.save.yen < 1200) return h.say(L("ステーキ_は せんにひゃくえん_です。", "A steak is 1200 yen. (Help in another house to earn pocket money.)"));
    let done = "ミディアム", side = "ライス";
    h.run([
      h.quiz(L("なんめいさま_ですか。", "How many people? (only you)"), "ひとりです|hitori desu, one", ["ひとつです|hitotsu desu, one thing", "いっぽんです|ippon desu, one stick"]),
      h.one(
        h.ask("ごちゅうもん_は？", "What would you like to order?", "ステーキを ください|suteeki o kudasai, steak please", "ステーキを どうぞ|suteeki o douzo, have a steak", "ステーキですか|suteeki desu ka, is it a steak?"),
        h.ask("みず_が ほしい_です。なん_と いいます_か。", "You want some water. What do you say?", "おみず ください|omizu kudasai, water please", "おみず どうぞ|omizu douzo, have some water", "おみずですね|omizu desu ne, it's water, isn't it"),
        h.ask("メニュー_が みたい_です。なん_と いいます_か。", "You want to see the menu. What do you say?", "メニューを ください|menyuu o kudasai, the menu please", "メニューを たべます|menyuu o tabemasu, I eat the menu", "さようなら|sayounara, goodbye"),
      ),
      h.choose(L("やきかた_は どう します_か。", "How would you like it cooked?"), ["レア|rea, rare", "ミディアム|midiamu, medium", "ウェルダン|werudan, well done"], (t) => (done = t)),
      h.choose(L("ライス_と パン、どちら_に します_か。", "Rice or bread?"), ["ライス|raisu, rice", "パン|pan, bread"], (t) => (side = t)),
    ], () => { ordered = 1200; game.chime("bell"); h.say(L(`${done}_と ${side}_です_ね。おまたせしました！`, "Here it is, sorry to keep you waiting!")); });
  };
  const eatAndPay = () => {
    if (!ordered) return h.say(L("まず、ごちゅうもん_を どうぞ。", "Please order first."));
    h.run([
      h.one(
        h.ask("たべる まえ_に、なん_と いいます_か。", "What do you say before eating?", "いただきます|itadakimasu", "ごちそうさま|gochisousama", "おやすみ|oyasumi"),
        h.ask("ステーキ_は なに_で きります_か。", "What do you cut steak with?", "ナイフ|naifu, a knife", "スプーン|supuun, a spoon", "ストロー|sutoroo, a straw"),
        h.ask("いい あじ_です！なん_と いいます_か。", "It tastes wonderful. What do you say?", "おいしい！|oishii, delicious", "まずい！|mazui, it tastes bad", "いたい！|itai, ouch"),
      ),
      h.quiz(L("たべました。おかね_を はらいます。なん_と いいます_か。", "Finished, and you want to pay. How do you ask for the bill?"), "おかいけい おねがいします|okaikei onegai shimasu", ["おかわり おねがいします|okawari onegai shimasu, more please", "おみず おねがいします|omizu onegai shimasu, water please"]),
    ], () => h.till(ordered, () => { ordered = 0; h.reward(L("ごちそうさまでした！また どうぞ。", "Thank you! Please come again."), 1300); }));
  };
  h.spot(218, 176, "Eat", "ステーキ", eatAndPay, { mark: 136 });
  h.host(["ちゅうもん", "chuumon, order (¥1200, pay after)", order], ["おかいけい", "okaikei, eat and pay", eatAndPay]);
  return h.room;
};

const tennis: RoomMaker = (game) => {
  const h = house(game, "tennis", { w: 288, h: 214, floor: ["#FFD9A8", "#FFCE94"], wall: "#CFE0FA", host: { name: "コーチ (coach)", x: 144, y: 88, at: [144, 108], hello: L("テニス_を しません_か。", "Shall we play tennis?") } });
  h.flat(court(), 144, 184);
  h.flat(rackets(), 58, 48);
  h.word(1, 138, 44);
  h.lettersBoard(196);
  h.solid(net(), 144, 130, 6);
  h.word(0, 36, 98);
  h.word(2, 252, 102);
  h.solid(crate(GOLD, 24), 236, 178);
  h.solid(clothesRack([WHITE, BLUE]), 40, 184, 8);
  const balls = h.ware("ball", "ボール", "booru", "a ball", 200, pic(10, 10, (r, g) => { dot(g, 5, 5, 5, 5, GOLD); r(1, 4, 8, 1, WHITE); }));
  const ways: [string, string][] = [["みぎ", "migi, right"], ["ひだり", "hidari, left"], ["まえ", "mae, forward"], ["うしろ", "ushiro, back"]];
  const rally = () => h.run(Array.from({ length: 5 }, (_, i): Step => {
    const [ja, sub] = ways[Math.floor(Math.random() * 4)];
    return { q: L(`${ja}！`, `Ball ${i + 1} of 5. Which way?`), listen: true, hint: `${ja}: ${sub.split(", ")[1]}.`, c: ways.map((w) => ({ t: ["→", "←", "↑", "↓"][ways.indexOf(w)], s: w[1].split(", ")[1], ok: w[0] === ja })) };
  }), () => h.reward(L("ナイス！いい テニス_です_ね。", "Nice! Good tennis."), 200));
  h.spot(144, 146, "Play", "ラリー", rally, { mark: 112 });
  h.host(["ラリー", "rarii, a rally", rally], ["かう", "kau, buy balls", () => h.sell(L("ボール_は いかが_です_か。", "How about some balls?"), [balls])]);
  return h.room;
};

const coffee: RoomMaker = (game) => {
  const h = house(game, "coffee", { w: 268, h: 196, floor: ["#A9755A", "#9E6B52"], wall: "#F3DCC0", host: { name: "マスター (café owner)", x: 186, y: 90, at: [186, 118], hello: L("いらっしゃいませ。こんにちは。", "Welcome. Hello.") } });
  h.flat(sign("メニュー  コーヒー 400  ココア 450", "#4B2A20", "#FFF3DC"), 186, 24);
  h.flat(window_(48, 32), 42, 42);
  h.word(2, 92, 44);
  h.lettersBoard(132);
  h.solid(counter(96, WOOD, COCOA), 188, 104);
  h.on(espresso(), 214, 104, 16); h.on(register(), 158, 104, 16);
  h.solid(bottles(34, 36), 24, 100, 10);
  h.word(0, 116, 112);
  h.word(1, 40, 150);
  for (const [x, y] of [[72, 176], [206, 148], [226, 188]] as const) { h.solid(table(24, CREAM), x, y, 9); h.flat(chair(), x - 21, y + 2); h.flat(chair(), x + 21, y + 2); }
  h.solid(vase(CORAL), 252, 96, 6);
  const order = () => {
    let hot = "ホット", size = "エム", here = true;
    h.run([
      h.choose(L("ごちゅうもん_を どうぞ。ホット_です_か、アイス_です_か。", "Your order. Hot or iced?"), ["ホット|hotto, hot", "アイス|aisu, iced"], (t) => (hot = t)),
      h.choose(L("サイズ_は？", "What size?"), ["エス|esu, small", "エム|emu, medium", "エル|eru, large"], (t) => (size = t)),
      h.choose(L("ミルク_と さとう_は？", "Milk and sugar?"), ["ミルク|miruku, milk", "さとう|satou, sugar", "ブラック|burakku, black"]),
      h.choose(L("てんない_で おめしあがり_ですか。", "Will you have it here?"), ["てんないで|tennai de, here", "もちかえりで|mochikaeri de, to take away"], (t) => (here = t === "てんないで")),
      h.one(
        h.ask("コーヒー_は あつい_です。どう します_か。", "The coffee is hot. What do you do?", "ふうふう する|fuufuu suru, blow on it", "ごくごく のむ|gokugoku nomu, gulp it", "なげる|nageru, throw it"),
        h.ask("「にがい」_のみもの_は どれ？", "Which drink is bitter?", "ブラックコーヒー|burakku koohii, black coffee", "ココア|kokoa, cocoa", "ジュース|juusu, juice"),
        h.ask("みせ_を でます。みせの ひと_は なん_と いいます_か。", "You leave the café. What does the owner say?", "ありがとうございました|arigatou gozaimashita, thank you", "いらっしゃいませ|irasshaimase, welcome", "いただきます|itadakimasu, said before eating"),
        h.ask("「ホット」_の はんたい_は？", "What is the opposite of hot (drink)?", "アイス|aisu, iced", "ミルク|miruku, milk", "カップ|kappu, a cup"),
      ),
    ], () => h.till(size === "エス" ? 350 : size === "エル" ? 450 : 400, () => {
      if (!here) game.give(h.ware("koohii", "コーヒー", "koohii", "a coffee to take away", 400, pic(10, 15, (r) => { box(r, 1, 3, 8, 12, CREAM); r(0, 1, 10, 3, COCOA); r(2, 7, 6, 4, WOOD); })).id!);
      h.reward(L(`${hot}コーヒー、${size}サイズ_です。どうぞ。`, "Here is your coffee."), size === "エル" ? 550 : 500);
    }));
  };
  h.spot(72, 190, "Sit", "せき", () => h.say(L("ゆっくり して いって ください_ね。", "Take your time.")), { mark: 150 });
  h.host(["ちゅうもん", "chuumon, order a coffee", order]);
  return h.room;
};

const phone: RoomMaker = (game) => {
  const h = house(game, "phone", { w: 260, h: 190, floor: ["#F4F1FB", "#E6E0F6"], wall: "#FFFFFF", host: { name: "てんいん (shop assistant)", x: 130, y: 92, at: [130, 116], hello: L("いらっしゃいませ。スマホ_を おさがし_です_か。", "Welcome. Looking for a phone?") } });
  h.flat(sign("スマホ ショップ", "#7657B8", "#FFFFFF"), 130, 22);
  h.flat(noticeBoard(44, 28), 36, 40);
  h.word(2, 196, 44);
  h.lettersBoard(230);
  h.solid(counter(64, WHITE, DARK_WISTERIA), 130, 102);
  h.on(register(), 150, 102, 16);
  h.solid(bigPhone(), 28, 106, 8);
  h.solid(phoneTable(CORAL), 56, 150, 10); h.solid(phoneTable(GOLD), 204, 150, 10);
  h.word(0, 218, 108);
  h.word(1, 30, 184);
  const buy = () => {
    const digits = Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 9));
    const names = ["ゼロ", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"];
    const num = (d: number[]) => d.join(" ");
    let colour = "しろ";
    h.run([
      h.choose(L("いろ_は どれ_に します_か。", "Which colour?"), ["しろ|shiro, white", "くろ|kuro, black", "ピンク|pinku, pink"], (t) => (colour = t)),
      { q: L(digits.map((d) => names[d]).join("、"), "Your new number ends with these four digits. Which is it?"), listen: true, hint: "いち 1, に 2, さん 3, よん 4, ご 5, ろく 6, なな 7, はち 8, きゅう 9.", c: [{ t: num(digits), ok: true }, { t: num([digits[1], digits[0], digits[2], digits[3]].join("") === digits.join("") ? [(digits[0] % 9) + 1, ...digits.slice(1)] : [digits[1], digits[0], digits[2], digits[3]]), ok: false }, { t: num([...digits.slice(0, 3), (digits[3] % 9) + 1]), ok: false }] },
      h.one(
        h.ask("でんわに でる_とき、なん_と いいます_か。", "What do you say when you answer the phone?", "もしもし|moshi moshi, hello", "いただきます|itadakimasu", "さようなら|sayounara"),
        h.ask("でんわ_の こえ_が きこえません。なん_と いいます_か。", "You can't hear the caller. What do you say?", "もういちど おねがいします|mou ichido onegai shimasu, once more please", "おかわり おねがいします|okawari onegai shimasu, seconds please", "おかいけい おねがいします|okaikei onegai shimasu, the bill please"),
        h.ask("でんわ_を きる まえ_に、なん_と いいます_か。", "What do you say before hanging up?", "しつれいします|shitsurei shimasu, goodbye (polite)", "いらっしゃいませ|irasshaimase, welcome", "おかえりなさい|okaerinasai, welcome back"),
        h.ask("スマホ_の でんき_が ありません。どう します_か。", "The battery is flat. What do you do?", "じゅうでんする|juuden suru, charge it", "あらう|arau, wash it", "たべる|taberu, eat it"),
      ),
    ], () => h.reward(L(`${colour}_の スマホ、せってい できました！`, "Your phone is set up. (This one is for practice, no charge.)")));
  };
  const cases = h.ware("case", "ケース", "keesu", "a phone case", 500, pic(10, 15, (r) => { box(r, 0, 0, 10, 15, DEEP_PINK); box(r, 2, 2, 4, 4, INK); }));
  h.spot(204, 162, "Try", "スマホ", buy, { mark: 116 });
  h.host(["せってい", "settei, set up a new phone", buy], ["かう", "kau, buy a case", () => h.sell(L("ケース_は いかが_です_か。", "How about a case?"), [cases])]);
  return h.room;
};

const tyre: RoomMaker = (game) => {
  const h = house(game, "tyre", { w: 280, h: 196, floor: ["#A89CA2", "#9E9298"], wall: "#D9D0E8", host: { name: "せいびし (mechanic)", x: 214, y: 140, at: [214, 160], hello: L("いらっしゃい！どうしました_か。", "Welcome! What's the matter?") } });
  h.flat(toolWall(), 44, 46);
  h.word(1, 182, 44);
  h.lettersBoard(232);
  h.solid(lift(), 108, 112, 10);
  h.on(car(CORAL), 108, 112, 8);
  h.solid(tyres(4), 24, 112, 10); h.solid(tyres(3), 24, 158, 10); h.solid(tyres(2), 56, 176, 10);
  h.word(0, 188, 108);
  h.word(2, 252, 106);
  h.solid(counter(44, STONE, COCOA), 214, 148);
  h.on(register(), 224, 148, 16);
  h.solid(barrel(RED), 260, 184, 10);
  const change = () => h.run([
    // Three of the five steps, kept in the order of the job.
    ...h.some(3, 0, 1, 2, 3, 4).sort().map((i) => [
      h.ask("タイヤ_を かえます。まず、なに_を します_か。", "Let's change the tyre. First?", "くるまを あげる|kuruma o ageru, lift the car", "タイヤを あらう|taiya o arau, wash the tyre", "エンジンを かける|enjin o kakeru, start the engine"),
      h.ask("くるま_を あげました。つぎ_は？", "The car is up. Next?", "ナットを はずす|natto o hazusu, take off the nuts", "ナットを しめる|natto o shimeru, tighten the nuts", "くるまを おろす|kuruma o orosu, lower the car"),
      h.ask("ふるい タイヤ_を…", "The old tyre...", "とります|torimasu, take it off", "つけます|tsukemasu, put it on", "ぬります|nurimasu, paint it"),
      h.ask("あたらしい タイヤ_を つけて、ナット_を…", "With the new tyre on, the nuts...", "しめます|shimemasu, tighten them", "たべます|tabemasu, eat them", "はずします|hazushimasu, take them off"),
      h.ask("さいご_に くるま_を…", "Last, the car...", "おろします|oroshimasu, lower it", "あげます|agemasu, lift it", "わすれます|wasuremasu, forget it"),
    ][i]),
    h.one(
      h.ask("タイヤ_は どんな かたち？", "What shape is a tyre?", "まる|maru, a circle", "しかく|shikaku, a square", "さんかく|sankaku, a triangle"),
      h.ask("くるま_に タイヤ_は いくつ？", "How many tyres are on a car?", "よっつ|yottsu, four", "ふたつ|futatsu, two", "いつつ|itsutsu, five"),
      h.ask("しんごう_の 「あか」。どう します_か。", "The light is red. What do you do?", "とまる|tomaru, stop", "はしる|hashiru, run", "まがる|magaru, turn"),
    ),
  ], () => { game.chime("bell"); h.reward(L("かんぺき！てつだって くれて ありがとう。", "Perfect! Thanks for helping."), 300); });
  h.spot(108, 126, "Work", "タイヤ", change, { mark: 62 });
  h.host(["てつだう", "tetsudau, help change a tyre", change]);
  return h.room;
};

const hotel: RoomMaker = (game) => {
  const h = house(game, "hotel", { w: 296, h: 206, floor: ["#8F5F8A", "#85567F"], wall: "#FFF3DC", host: { name: "フロント (receptionist)", x: 148, y: 98, at: [148, 124], hello: L("いらっしゃいませ。ごよやく_は あります_か。", "Welcome. Do you have a booking?") } });
  h.flat(keyRack(), 148, 40);
  h.flat(lifts(), 250, 56);
  h.lettersBoard(86);
  h.flat(sign("フロント"), 148, 13);
  h.flat(rug(44, 150, RED, DARK_CORAL), 148, 206);
  h.solid(counter(78, "#E9CB8E", DARK_WOOD, 22), 148, 112, 12);
  h.on(pic(12, 9, (r, g) => { dot(g, 6, 6, 6, 4, GOLD); r(5, 0, 2, 3, INK); }), 126, 112, 20);
  h.solid(hotelBed(), 40, 100, 20);
  h.word(0, 30, 140);
  h.word(1, 40, 188);
  h.word(2, 220, 116);
  h.solid(cart(), 262, 164, 10);
  h.solid(vase(RED, GOLD), 196, 74, 6);
  const room_ = 201 + Math.floor(Math.random() * 3);
  const checked = () => !!game.save.flags["houses.hotel.in"];
  const check = (on: boolean) => { game.save.flags["houses.hotel.in"] = on; game.keep(); };
  const checkIn = () => {
    if (checked()) return h.say(L("おへや_は にかい_です。", "You are checked in. Your room is on the second floor."));
    const [time, sound] = h.one(["ろくじ", "six"], ["しちじ", "seven"], ["はちじ", "eight"], ["くじ", "nine"]);
    h.run([
      h.one(
        h.ask("おなまえ_は？", "Your name, please?", "たまです|tama desu, I'm Tama", "ねこです|neko desu, I'm a cat", "たまごです|tamago desu, I'm an egg"),
        h.ask("ごよやく_は ありますか。", "Do you have a booking?", "はい、あります|hai arimasu, yes I do", "はい、たべます|hai tabemasu, yes I'll eat", "はい、ねました|hai nemashita, yes I slept"),
        h.ask("どちら_から きました_か。", "Where have you come from?", "えきから きました|eki kara kimashita, from the station", "えきですか|eki desu ka, is it the station?", "えきへ いきます|eki e ikimasu, I'm going to the station"),
      ),
      h.choose(L("なんぱく_ですか。", "How many nights?"), ["いっぱく|ippaku, one night", "にはく|nihaku, two nights", "さんぱく|sanpaku, three nights"]),
      { q: L(`ちょうしょく_は ${time}_から_です。`, "Breakfast is from... when? Listen."), listen: true, ask: "What time is breakfast from?", hint: `${time} is ${sound} o'clock.`, c: ["ろくじ", "しちじ", "はちじ", "くじ"].map((t, i) => ({ t: `${i + 6}:00`, ok: t === time })) },
      ], () => { check(true); game.chime("bell"); h.say(L("かぎ_を どうぞ。おへや_は にかい_です。", "Here is your key. Your room is on the second floor.")); game.toast(`Room ${room_}. The bed is on the left.`); });
  };
  const sleep = () => {
    if (!checked()) return h.say(L("さきに チェックイン_を おねがいします。", "Please check in first."));
    h.run([h.one(
      h.ask("ねる まえ_に、なん_と いいます_か。", "What do you say before bed?", "おやすみなさい|oyasuminasai", "おはようございます|ohayou gozaimasu", "いただきます|itadakimasu"),
      h.ask("へや_が くらい_です。どう します_か。", "The room is dark. What do you do?", "でんきを つける|denki o tsukeru, switch on the light", "でんきを けす|denki o kesu, switch off the light", "まどを たべる|mado o taberu, eat the window"),
      h.ask("あさ しちじ_に おきたい_です。なに_が いります_か。", "You want to get up at seven. What do you need?", "めざましどけい|mezamashidokei, an alarm clock", "かさ|kasa, an umbrella", "はし|hashi, chopsticks"),
    )], () => { check(false); h.reward(L("おはよう ございます！よく ねむれました_か。", "Good morning! Did you sleep well?")); });
  };
  h.spot(40, 112, "Sleep", "ベッド", sleep, { mark: 66 });
  h.spot(250, 70, "Ride", "エレベーター", () => h.say(L("うえ_へ まいります。", "Going up.")), { mark: 30 });
  h.host(["チェックイン", "chekkuin, check in", checkIn]);
  return h.room;
};

const tower: RoomMaker = (game) => {
  const h = house(game, "tower", { w: 268, h: 186, floor: ["#C9B6EF", "#BDA9E8"], wall: "#7657B8", host: { name: "ガイド (guide)", x: 56, y: 118, at: [56, 138], hello: L("タワー_へ ようこそ！", "Welcome to the tower!") } });
  h.flat(skyWindow(), 134, 48);
  h.flat(pic(268, 4, (r) => { r(0, 0, 268, 2, GOLD); r(0, 2, 268, 2, INK); }), 134, 60);
  h.solid(scope(), 110, 82, 8); h.solid(scope(), 222, 82, 8);
  h.word(0, 164, 110);
  h.word(1, 34, 80);
  h.word(2, 222, 134);
  h.solid(counter(46, GOLD, RED), 56, 126);
  h.on(register(), 66, 126, 16);
  h.flat(rug(72, 40, DEEP_PINK, RED), 134, 152);
  h.lettersBoard(134, 58);
  h.solid(pic(30, 44, (r) => { box(r, 0, 0, 30, 44, STONE); box(r, 3, 6, 11, 38, DARK_WISTERIA); box(r, 16, 6, 11, 38, DARK_WISTERIA); r(12, 2, 6, 3, CORAL); }), 244, 180, 10);
  const today = new Date().toDateString();
  let ticket = game.save.flags["houses.tower.ticket"] === today;
  const buy = () => ticket ? h.say(L("チケット_は もう あります_よ。", "You already have today's ticket. Try a telescope.")) : h.run([
    h.one(
      h.ask("おとな_ですか、こども_ですか。たま_は こねこ_です。", "Adult or child? Tama is a little cat.", "こども いちまい|kodomo ichimai, one child", "おとな さんまい|otona sanmai, three adults", "こども いっぽん|kodomo ippon, one stick of child"),
      h.ask("きっぷ_は どこ_で かいます_か。", "Where do you buy a ticket?", "まどぐち|madoguchi, the ticket window", "だいどころ|daidokoro, the kitchen", "おふろ|ofuro, the bath"),
      h.ask("タワー_は どんな たてもの？", "What is a tower like?", "たかい|takai, tall", "ひくい|hikui, low", "ちいさい|chiisai, small"),
    ),
  ], () => h.till(200, () => { ticket = true; game.save.flags["houses.tower.ticket"] = today; game.keep(); game.toast("きっぷ (ticket) ready. Look through a telescope!"); h.say(L("はい、チケット_です。ぼうえんきょう_を どうぞ。", "Your ticket. Please try the telescope.")); }));
  const views: [string, string][] = [["うみ", "umi, the sea"], ["やま", "yama, a mountain"], ["ビル", "biru, buildings"], ["ふね", "fune, a boat"], ["こうえん", "kouen, a park"], ["でんしゃ", "densha, a train"]];
  const look = () => {
    if (!ticket) return h.say(L("さきに チケット_を かって ください。", "Please buy a ticket first."));
    h.run(shuffled(views).slice(0, 3).map(([ja, sub]): Step => ({ q: L(`${ja}_が みえます。`, "What can you see? Listen."), listen: true, hint: `It is ${sub.split(", ")[1]}.`, c: [{ t: ja, s: sub, ok: true }, ...shuffled(views.filter((v) => v[0] !== ja)).slice(0, 2).map((v) => ({ t: v[0], s: v[1], ok: false }))] })),
      () => h.reward(L("けしき_が きれい_ですね！", "What a view!"), 350));
  };
  h.spot(110, 94, "Look", "ぼうえんきょう", look, { mark: 50 });
  h.host(["チケット", "chiketto, buy a ticket (¥200)", buy]);
  return h.room;
};

/* ── The five further along ── */
const guitar: RoomMaker = (game) => {
  const h = house(game, "guitar", { w: 268, h: 196, floor: ["#8E5C4A", "#845342"], wall: "#FFE6EC", host: { name: "ギタリスト (guitarist)", x: 134, y: 110, at: [134, 132], hello: L("やあ！ギター、ひいて みる？", "Hi! Want to try the guitar?"), talk: [
    { text: L("どんな おんがく_が すき_ですか。", "What music do you like?"), answers: [{ reply: L("ロック_です。", "Rock."), then: L("いい_ね！おおきい おと_で いこう。", "Nice! Let's play loud.") }, { reply: L("しずかな きょく_です。", "Quiet songs."), then: L("じゃあ、やさしく ひく_ね。", "Then I'll play softly.") }] },
    { text: L("この ギター_は どうですか。", "How is this guitar?"), right: L("かっこいい_ですね。", "It's cool."), wrong: [L("おいしい_ですね。", "It's tasty."), L("ねむい_ですね。", "It's sleepy.")] },
  ] } });
  h.flat(guitarWall(), 68, 48);
  h.flat(noticeBoard(44, 28), 232, 40);
  h.lettersBoard(164);
  h.solid(drums(), 214, 106, 14);
  h.solid(amp(), 36, 104, 10);
  h.word(0, 82, 104);
  h.word(1, 180, 154);
  h.word(2, 232, 176);
  h.solid(stool(RED), 134, 124, 6);
  h.flat(rug(86, 44, DARK_WISTERIA, COCOA), 70, 170);
  const notes: string[] = ["ド", "レ", "ミ", "ソ"];
  const tunes = () => h.run([2, 3, 4].map((len): (() => Step) => () => {
    const tune = Array.from({ length: len }, () => notes[Math.floor(Math.random() * 4)]);
    const other = () => { const t = [...tune]; const i = Math.floor(Math.random() * len); t[i] = notes[(notes.indexOf(t[i]) + 1 + Math.floor(Math.random() * 3)) % 4]; return t.join(" "); };
    const wrong = new Set<string>(); while (wrong.size < 2) wrong.add(other());
    return { q: L(tune.join("、"), "Which tune did you hear?"), listen: true, hint: "ド do, レ re, ミ mi, ソ so.", c: [{ t: tune.join(" "), ok: true }, ...[...wrong].map((t) => ({ t, ok: false }))] };
  }), () => { game.chime("bell"); h.reward(L("すごい！みみ_が いい_ね。", "Wow! You have good ears.")); });
  const pick = h.ware("pikku", "ピック", "pikku", "a guitar pick", 150, pic(9, 10, (r) => { r(0, 0, 9, 5, INK); r(1, 1, 7, 4, RED); r(2, 5, 5, 3, RED); r(3, 8, 3, 2, INK); }));
  h.spot(36, 116, "Play", "アンプ", () => { game.chime("bell"); game.toast("ジャーン！ (jaan! a big chord)"); }, { mark: 70 });
  h.host(["きく", "kiku, copy a tune", tunes], ["かう", "kau, buy a pick", () => h.sell(L("ピック_は どう？", "How about a pick?"), [pick])]);
  return h.room;
};

const radio: RoomMaker = (game) => {
  const h = house(game, "radio", { w: 260, h: 194, floor: ["#C08A5A", "#B68051"], wall: "#DCCEFC", host: { name: "アナウンサー (announcer)", x: 180, y: 108, at: [180, 136], hello: L("こんにちは、ラジオ_の じかん_です！", "Hello, it's radio time!"), talk: [
    { text: L("ラジオ_を ききます_か。", "Do you listen to the radio?"), answers: [{ reply: L("はい、まいにち。", "Yes, every day."), then: L("ありがとう ございます！", "Thank you!") }, { reply: L("ときどき_です。", "Sometimes."), then: L("また きいて ください_ね。", "Please listen again.") }] },
    { text: L("すきな ばんぐみ_は なんですか。", "What programme do you like?"), right: L("てんきよほう_です。", "The weather forecast."), wrong: [L("てんぷら_です。", "Tempura."), L("でんしゃ_です。", "Trains.")] },
  ] } });
  const lamp = { img: onAir(false), x: 180, base: 26, flat: true };
  h.room.things.push(lamp);
  h.flat(shelves(84, 40, (r, x, y, i, g) => { box(r, x, y, 12, 8, [CORAL, CREAM, BLUE, GOLD][i % 4]); dot(g, x + 4, y + 4, 2.4, 2.4, COCOA); r(x + 8, y + 3, 2, 2, WHITE); }, 15), 52, 48);
  h.word(0, 116, 108);
  h.lettersBoard(234);
  h.solid(counter(72, STONE, DARK_WISTERIA), 180, 120);
  h.on(mic(), 164, 120, 16); h.on(pic(26, 14, (r) => { box(r, 0, 0, 26, 14, COCOA); for (let x = 3; x < 23; x += 5) { r(x, 3, 2, 8, STONE); r(x - 1, 4 + (x % 3) * 2, 4, 2, GOLD); } }), 198, 120, 16);
  h.word(1, 40, 106);
  h.word(2, 58, 154);
  h.solid(table(46, DARK_WOOD), 210, 176, 9);
  h.on(pic(30, 18, (r, g) => { box(r, 0, 4, 30, 14, WOOD); dot(g, 9, 11, 5, 5, COCOA); r(17, 7, 10, 4, CREAM); r(21, 7, 1, 4, RED); r(24, 0, 1, 5, STONE); }), 210, 176, 10);
  const skies: [string, string][] = [["はれ", "hare, sunny"], ["あめ", "ame, rain"], ["くもり", "kumori, cloudy"], ["ゆき", "yuki, snow"]];
  const days: [string, string][] = [["きょう", "Today"], ["あした", "Tomorrow"], ["あさって", "The day after tomorrow"]];
  const forecast = () => {
    lamp.img = onAir(true);
    h.run(days.map(([d, en]): Step => {
      const [ja, sub] = skies[Math.floor(Math.random() * 4)];
      return { q: L(`${d}_は ${ja}_でしょう。`, `${en}: what weather did the radio say?`), listen: true, hint: `${ja} is ${sub.split(", ")[1]}.`, c: skies.map((s) => ({ t: s[0], s: s[1], ok: s[0] === ja })) };
    }), () => { lamp.img = onAir(false); h.reward(L("ききとり、かんぺき_です！", "Perfect listening!")); });
  };
  h.spot(210, 188, "Listen", "てんき", forecast, { mark: 142 });
  h.host(["てんき", "tenki, hear the weather", forecast]);
  return h.room;
};

const doors: RoomMaker = (game) => {
  const h = house(game, "doors", { w: 272, h: 196, floor: ["#E9CB8E", "#DFBE7E"], wall: "#E4ECFA", host: { name: "ドアや (door maker)", x: 190, y: 144, at: [190, 164], hello: L("いらっしゃい。ドア_を あけて みて。", "Welcome. Try opening a door."), talk: [
    { text: L("いえ_の ドア_は おします_か、ひきます_か。", "Do you push or pull your door at home?"), answers: [{ reply: L("おします。", "I push."), then: L("かんたん_です_ね。", "That's easy.") }, { reply: L("ひきます。", "I pull."), then: L("にほん_の げんかん_は そと_に ひらく ことが おおい_です_よ。", "Front doors in Japan often open outward.") }] },
    { text: L("ドア_を しめて くださいね。", "Please shut the door."), right: L("はい、しめます。", "Yes, I will."), wrong: [L("はい、ねます。", "Yes, I'll sleep."), L("はい、あらいます。", "Yes, I'll wash it.")] },
  ] } });
  h.lettersBoard(136);
  const colours: [string, string, string][] = [["あかい", "akai, red", RED], ["あおい", "aoi, blue", BLUE], ["きいろい", "kiiroi, yellow", GOLD], ["しろい", "shiroi, white", "#FFFFFF"]];
  const inside = ["ねこ (neko, a cat)", "ゆき (yuki, snow)", "はな (hana, flowers)", "ほし (hoshi, stars)"];
  colours.forEach(([ja, , c], i) => {
    const x = [32, 80, 192, 240][i];
    h.flat(doorPic(c, i % 2 ? "ひく" : "おす"), x, 52);
    h.spot(x, 66, "Open", `${ja} ドア`, () => {
      const [word, right] = h.one(["おす", "push"], ["ひく", "pull"], ["しめる", "shut"], ["あける", "open"]);
      h.run([
        { q: L(word, "A door sign says this. What do you do?"), hint: `${word} means ${right}.`, c: ["push", "pull", "shut", "open"].map((m) => ({ t: m, ok: m === right })) },
      ], () => { game.chime("door"); game.toast(`Behind it: ${inside[i]}`); });
    }, { mark: 26 });
  });
  h.word(0, 136, 104);
  h.word(1, 46, 130);
  h.word(2, 46, 172);
  h.solid(counter(48), 190, 152);
  h.on(register(), 200, 152, 16);
  h.solid(pic(52, 20, (r) => { for (const x of [2, 44]) box(r, x, 6, 6, 14, DARK_WOOD); box(r, 0, 4, 52, 6, WOOD); r(8, 1, 28, 3, STONE); r(36, 0, 8, 5, RED); }), 228, 110, 10);
  const order = () => {
    const want = colours[Math.floor(Math.random() * 4)];
    h.run([
      { q: L(`${want[0]} ドア_を ください。`, "A customer is ordering. Which door?"), listen: true, hint: `${want[0]} is ${want[1].split(", ")[1]}.`, c: colours.map((c) => ({ t: `${c[0]} ドア`, s: c[1], ok: c === want, icon: doorPic(c[2]) })) },
      h.one(
        h.ask("とどけました。おきゃくさん_が 「ありがとう」_と いいました。", "Delivered. The customer thanks you. You say?", "どういたしまして|dou itashimashite, you're welcome", "ごちそうさま|gochisousama", "いってきます|ittekimasu"),
        h.ask("おきゃくさん_の いえ_に つきました。なん_と いいます_か。", "You arrive at the customer's house. What do you say?", "ごめんください|gomen kudasai, hello, anyone home?", "おやすみなさい|oyasuminasai, good night", "ごちそうさま|gochisousama, said after eating"),
        h.ask("ドア_は おもい_です。なん_と いいます_か。", "The door is heavy. You ask for help. What do you say?", "てつだって ください|tetsudatte kudasai, please help me", "たべて ください|tabete kudasai, please eat", "ねて ください|nete kudasai, please sleep"),
      ),
    ], () => h.reward(L("たすかりました！", "You helped a lot!")));
  };
  h.spot(228, 122, "Deliver", "ちゅうもん", order, { mark: 84 });
  h.host(["てつだう", "tetsudau, deliver a door", order]);
  return h.room;
};

const bananas: RoomMaker = (game) => {
  const h = house(game, "bananas", { w: 248, h: 188, floor: ["#D9B48A", "#D0AA7F"], wall: "#FFEBC2", host: { name: "バナナや (banana seller)", x: 124, y: 94, at: [124, 120], hello: L("やすい_よ！あまい バナナ_だ_よ！", "Cheap! Sweet bananas!"), talk: [
    { text: L("バナナ、いつ たべる？", "When do you eat bananas?"), answers: [{ reply: L("あさ、たべる。", "In the morning."), then: L("げんき_が でる_ね！", "That gives you energy!") }, { reply: L("おやつ_に。", "As a snack."), then: L("おやつ_に ぴったり_だ_よ。", "Perfect for a snack.") }] },
    { text: L("この バナナ、どう？", "How's this banana?"), right: L("あまくて おいしい！", "Sweet and tasty!"), wrong: [L("あまくて ねむい！", "Sweet and sleepy!"), L("さむくて おいしい！", "Cold weather and tasty!")] },
  ] } });
  h.flat(bunches(), 124, 36);
  h.lettersBoard(212);
  h.flat(sign("いっぽん 50えん", "#FFD98A"), 36, 36);
  h.solid(counter(88, "#E9CB8E", DARK_WOOD), 124, 108);
  h.on(register(), 152, 108, 16);
  h.on(pic(22, 14, (r, g) => { box(r, 0, 8, 22, 6, STONE); r(10, 5, 2, 4, INK); dot(g, 11, 5, 11, 3, STONE); }), 96, 108, 16);
  h.solid(crate(GOLD, 30), 32, 92); h.solid(crate("#FFD98A", 30), 32, 122); h.solid(crate(GOLD, 30), 216, 92);
  h.word(0, 216, 126);
  h.word(1, 44, 168);
  h.word(2, 204, 168);
  const banana = h.ware("banana", "バナナ", "banana", "a banana", 50, pic(16, 10, (r) => { r(1, 4, 3, 3, INK); r(3, 5, 10, 4, INK); r(11, 2, 4, 5, INK); r(4, 6, 8, 2, GOLD); r(12, 3, 2, 3, GOLD); r(2, 5, 2, 1, DARK_GOLD); }));
  const counts: [number, string, string][] = [[1, "いっぽん", "ippon"], [2, "にほん", "nihon"], [3, "さんぼん", "sanbon"], [4, "よんほん", "yonhon"], [6, "ろっぽん", "roppon"], [8, "はっぽん", "happon"], [10, "じゅっぽん", "juppon"]];
  const count = () => h.run(shuffled(counts).slice(0, 4).map(([n, ja, ro]): Step => ({
    q: L(`バナナ_を ${ja} ください。`, "The customer asks for how many?"), listen: true, hint: `${ja} (${ro}) is ${n}.`,
    c: [{ t: `${n}`, s: read(n), ok: true }, ...shuffled(counts.filter((c) => c[0] !== n)).slice(0, 3).map((c) => ({ t: `${c[0]}`, s: read(c[0]), ok: false }))],
  })), () => h.reward(L("うる の_が じょうず_だ_ね！", "You're good at selling!"), 180));
  h.spot(124, 148, "Count", "かぞえる", count, { mark: 122 });
  h.host(["かう", "kau, buy bananas", () => h.sell(L("なんぼん いる？", "How many do you want?"), [banana])], ["てつだう", "tetsudau, help count", count]);
  return h.room;
};

const bakery2: RoomMaker = (game) => {
  const h = house(game, "bakery2", { w: 280, h: 200, floor: ["#FFE0C2", "#FAD5B2"], wall: "#FFF6E6", host: { name: "パンや (baker)", x: 224, y: 126, at: [224, 152], hello: L("いらっしゃいませ！やきたて_ですよ。", "Welcome! Fresh from the oven."), talk: [
    { text: L("どんな パン_が すき_ですか。", "What bread do you like?"), answers: [{ reply: L("メロンパン_です。", "Melon bread."), then: L("そと_が さくさく_ですよ。", "Crisp on the outside.") }, { reply: L("カレーパン_です。", "Curry bread."), then: L("あつい_から、き_を つけて。", "It's hot, so be careful.") }] },
    { text: L("あさ、なんじ_に パン_を やく_と おもう？", "What time do you think I bake?"), right: L("ごじ_ですか。", "At five?"), wrong: [L("ごえん_ですか。", "Five yen?"), L("ごにん_ですか。", "Five people?")] },
  ] } });
  h.flat(noren(60, "#D9553A", "パン"), 140, 22);
  h.solid(oven(), 246, 90, 12);
  h.lettersBoard(196);
  h.flat(window_(36, 28), 40, 40);
  h.solid(breadShelf(), 52, 102, 12); h.solid(breadShelf(), 122, 102, 12);
  h.solid(table(36), 38, 148, 9);
  h.on(trays(), 38, 148, 12);
  h.word(0, 108, 148);
  h.word(1, 180, 100);
  h.word(2, 46, 184);
  h.solid(counter(58, WOOD, CORAL), 224, 134);
  h.on(register(), 240, 134, 16);
  const breads: [string, string, number][] = [["メロンパン", "meronpan, melon bread", 180], ["あんパン", "anpan, bean-paste bun", 150], ["カレーパン", "karee pan, curry bread", 200], ["しょくパン", "shokupan, a loaf", 280]];
  const loaf = h.ware("pan", "パン", "pan", "bread", 200, pic(16, 12, (r, g) => { dot(g, 8, 6, 8, 6, GOLD); r(4, 3, 2, 1, CREAM); r(9, 4, 3, 1, DARK_GOLD); }));
  let tray: [string, number][] = [];
  const sum = () => tray.reduce((a, b) => a + b[1], 0);
  h.room.leave = () => {
    if (!tray.length) return true;
    h.say(L("おかいけい_を おねがいします。", "Please pay first, or put the bread back at the tray table."));
    return false;
  };
  const take = () => (game.save.yen < 150 && !tray.length ? h.say(L("パン_は ひゃくごじゅうえん_から_です。", "Bread starts at 150 yen. (Help in another house to earn pocket money.)")) : h.run([
    h.one(
      h.ask("まず、なに_を とります_か。", "What do you pick up first in a Japanese bakery?", "トレーと トング|toree to tongu, tray and tongs", "おはし|ohashi, chopsticks", "スプーン|supuun, a spoon"),
      h.ask("パン_は なに_で できて います_か。", "What is bread made from?", "こむぎこ|komugiko, wheat flour", "こめ|kome, rice grains", "すな|suna, sand"),
      h.ask("パン_は どこ_で やきます_か。", "Where is bread baked?", "オーブン|oobun, the oven", "れいぞうこ|reizouko, the fridge", "せんたくき|sentakuki, the washing machine"),
      h.ask("「やきたて」_の パン_は どんな パン？", "What is yakitate bread like?", "できたばかり|dekita bakari, just baked", "きのうの|kinou no, yesterday's", "つめたい|tsumetai, cold"),
    ),
  ], () => {
    const pickOne = () => game.menu("どの パン？", [
      ...breads.map(([ja, sub, price]) => ({ label: ja, sub, end: `¥${price}`, disabled: sum() + price > game.save.yen, pick: () => { tray.push([ja, price]); game.chime("pickup"); pickOne(); } })),
      { label: "レジへ", sub: "reji e, to the till", end: `${tray.length}こ`, disabled: !tray.length, pick: () => { game.closeMenu(); game.toast("Take your tray to the baker."); } },
      { label: "もどす", sub: "modosu, put it all back", disabled: !tray.length, pick: () => { tray = []; game.chime("pickup"); pickOne(); } },
    ], `dono pan? / Put bread on your tray with the tongs. On the tray: ¥${sum()}, you have ¥${game.save.yen}.`);
    pickOne();
  }));
  const pay = () => {
    if (!tray.length) return h.say(L("トレー_に パン_を のせて きて ください。", "Please bring your bread on a tray."));
    const total = sum();
    h.run([h.choose(L("ふくろ_は いります_か。", "Do you need a bag?"), ["おねがいします|onegai shimasu, yes please", "だいじょうぶです|daijoubu desu, no thanks"])], () => h.till(total, () => {
      game.give(loaf.id!, tray.length);
      tray = [];
      h.reward(L("ありがとう ございました！", "Thank you very much!"), 200);
    }));
  };
  h.spot(38, 162, "Take", "トレー", take, { mark: 116 });
  h.host(["レジ", "reji, pay at the till", pay]);
  return h.room;
};

export const katakana: Record<string, RoomMaker> = { wear, cake, iceCream, steak, tennis, coffee, phone, tyre, hotel, tower, guitar, radio, doors, bananas, bakery2 };
