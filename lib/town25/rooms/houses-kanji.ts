/** The old town: seventeen houses. Kanji is used only here, always with its reading. */
import { readingTalk, type TalkLine } from "@/lib/street/neighbours";
import type { ShopArtId } from "@/lib/street/pixels";
import type { RoomMaker } from "./api";
import {
  barrel, books, box, COCOA, CORAL, counter, crate, CREAM, cushion, DARK_CORAL, DARK_GOLD, DARK_WISTERIA, DARK_WOOD, 
  dot, frame, GOLD, house, INK, jars, K, L, LIGHT_BLUE, LILAC, noren, noticeBoard, oval, paperLamp, pic, PINK, read, RED, register, yenRead, rug, sack, shuffled, sign,
  STONE, stool, table, tatami, vase, WHITE, window_, WISTERIA, WOOD, BLUE, type H, type Step,
} from "./houses-kit";

/** "Read the three things aloud": the app's own question, asked by the person at home. */
function readings(h: H, id: ShopArtId) {
  h.run(readingTalk(id, false).map((x): Step => ({
    q: K(x.text.japanese, x.text.romaji, x.text.english),
    c: [x.right, ...x.wrong].map((s, i) => ({ t: s.japanese, s: `${s.romaji}, ${s.english}`, ok: i === 0 })),
  })), () => h.reward(L("せいかい_です！よく よめました。", "Correct! You read them well.")));
}
/** The offer to practise readings, for the person at home. */
const yomi = (h: H, id: ShopArtId): [string, string, () => void] => ["よみかた", "yomikata, how to read them", () => readings(h, id)];

/* ── Drawings ── */
const dango = (n = 1) => pic(10 * n + 4, 24, (r, g) => { for (let i = 0; i < n; i++) { const x = 7 + i * 10; r(x - 1, 2, 2, 22, WOOD); for (const [y, c] of [[6, PINK], [12, WHITE], [18, "#E9CB8E"]] as const) dot(g, x, y, 4, 3.6, c); } });
const redBench = () => pic(46, 14, (r) => { box(r, 0, 0, 46, 7, RED); for (const x of [4, 38]) box(r, x, 6, 4, 8, DARK_WOOD); r(3, 2, 40, 1, DARK_CORAL); });
const umbrella = () => pic(56, 52, (r, g) => { r(27, 14, 2, 38, DARK_WOOD); for (let j = 0; j < 14; j++) { const half = 6 + j * 2; r(28 - half, 2 + j, half * 2, 1, j > 11 ? DARK_CORAL : RED); } for (let x = 6; x < 52; x += 9) r(x, 14, 1, 3, GOLD); r(26, 0, 4, 2, INK); void g; });
const irori = () => pic(46, 40, (r, g) => { box(r, 0, 22, 46, 18, DARK_WOOD); r(4, 25, 38, 12, STONE); dot(g, 23, 31, 8, 4, CORAL); r(21, 27, 4, 4, GOLD); r(22, 0, 2, 16, INK); dot(g, 23, 20, 9, 6, COCOA); r(17, 14, 12, 2, INK); });
const pack = (c: string) => pic(18, 22, (r) => { box(r, 1, 4, 16, 18, c); box(r, 3, 0, 12, 6, WOOD); r(3, 13, 12, 1, INK); box(r, 4, 14, 10, 6, c); });
const post = (ch: string) => pic(18, 34, (r, g) => { r(8, 14, 3, 20, DARK_WOOD); box(r, 0, 0, 18, 17, "#E9CB8E"); g.fillStyle = INK; g.font = "900 11px 'Zen Kaku Gothic New',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, 9, 9); });
const wheel = () => pic(34, 28, (r, g) => { box(r, 6, 14, 22, 14, DARK_WOOD); dot(g, 17, 13, 16, 5, STONE); dot(g, 17, 8, 8, 6, "#C9802C"); oval(g, 17, 4, 5, 2, COCOA); });
const kiln = () => pic(54, 52, (r, g) => { dot(g, 27, 24, 27, 24, "#B9664A"); box(r, 0, 24, 54, 28, "#B9664A"); for (let y = 28; y < 50; y += 6) for (let x = (y % 12 ? 3 : 8); x < 48; x += 12) r(x, y, 8, 1, DARK_CORAL); dot(g, 27, 36, 12, 11, COCOA); r(19, 40, 16, 6, CORAL); r(23, 36, 7, 5, GOLD); });
const pots = () => pic(64, 40, (r, g) => { box(r, 0, 0, 64, 40, WOOD); for (let y = 16; y < 40; y += 19) { r(1, y, 62, 3, DARK_WOOD); for (let x = 10, i = 0; x < 60; x += 15, i++) { dot(g, x, y - 5, i % 2 ? 6 : 4, i % 2 ? 4 : 7, ["#C9802C", STONE, BLUE, CREAM][(i + y) % 4]); } } });
const moonWindow = () => pic(64, 52, (r, g) => { dot(g, 32, 26, 32, 26, DARK_WOOD); dot(g, 32, 26, 28, 22, "#3A2A78"); oval(g, 40, 19, 9, 9, "#FFE39A"); oval(g, 37, 17, 2, 2, GOLD); for (const [x, y] of [[12, 16], [20, 34], [48, 38], [26, 9]]) r(x, y, 1, 1, WHITE); r(10, 40, 1, 8, "#E9CB8E"); r(14, 37, 1, 10, "#E9CB8E"); r(18, 42, 1, 6, "#E9CB8E"); });
const dangoPile = () => pic(26, 26, (r, g) => { box(r, 3, 18, 20, 8, DARK_WOOD); r(0, 16, 26, 3, WOOD); for (const [x, y] of [[7, 13], [13, 13], [19, 13], [10, 8], [16, 8], [13, 3]]) dot(g, x, y, 3.6, 3.4, WHITE); });
const pampas = () => pic(20, 36, (r, g) => { for (const [x, y] of [[4, 4], [10, 0], [16, 6]]) { r(10 + (x - 10) / 2, y + 8, 1, 22 - y, DARK_GOLD); oval(g, x, y + 6, 2.4, 6, "#F3DCC0"); } box(r, 5, 25, 10, 11, DARK_WISTERIA); });
const backdrop = (c: string) => pic(82, 58, (r) => { r(0, 0, 82, 3, INK); box(r, 4, 2, 74, 56, c); for (let x = 12; x < 74; x += 16) r(x, 3, 1, 54, "rgba(255,255,255,.35)"); });
const camera = () => pic(24, 40, (r, g) => { box(r, 2, 4, 20, 14, COCOA); r(6, 1, 8, 4, INK); dot(g, 12, 11, 5, 5, LIGHT_BLUE); r(18, 6, 2, 2, RED); r(11, 18, 2, 20, INK); for (let i = 0; i < 18; i++) { r(11 - i / 2, 22 + i, 1, 1, INK); r(12 + i / 2, 22 + i, 1, 1, INK); } });
const studioLamp = () => pic(20, 46, (r, g) => { dot(g, 10, 10, 10, 10, STONE); oval(g, 10, 10, 6, 6, CREAM); r(9, 20, 2, 22, INK); r(3, 42, 14, 3, INK); });
const blackboard = (lines: string[]) => pic(108, 36, (r, g) => { box(r, 0, 0, 108, 36, WOOD); r(3, 3, 102, 28, "#4A3F6B"); g.fillStyle = "#FFF3DC"; g.font = "700 9px 'Zen Kaku Gothic New','Noto Sans JP',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; lines.forEach((t, i) => g.fillText(t, 54, 11 + i * 12)); r(20, 32, 8, 2, WHITE); r(32, 32, 8, 2, PINK); });
const desk = () => pic(28, 18, (r) => { box(r, 0, 0, 28, 7, "#E9CB8E"); r(2, 7, 2, 11, INK); r(24, 7, 2, 11, INK); box(r, 4, 6, 20, 5, WOOD); box(r, 7, 1, 8, 5, WHITE); r(17, 2, 7, 2, GOLD); });
const trainCar = () => pic(172, 60, (r, g) => {
  box(r, 0, 4, 172, 46, CREAM); box(r, 4, 0, 164, 7, STONE); r(1, 30, 170, 10, DARK_WISTERIA); r(1, 40, 170, 2, GOLD);
  for (let x = 30; x < 150; x += 26) box(r, x, 11, 20, 16, LIGHT_BLUE);
  box(r, 6, 10, 18, 38, STONE); r(9, 14, 12, 14, LIGHT_BLUE); box(r, 150, 10, 17, 22, LIGHT_BLUE); r(2, 43, 5, 4, GOLD);
  for (const x of [28, 50, 122, 144]) { dot(g, x, 52, 8, 8, COCOA); dot(g, x, 52, 3, 3, STONE); }
});
const rails = () => pic(200, 8, (r) => { for (let x = 3; x < 196; x += 9) r(x, 0, 4, 8, DARK_WOOD); r(0, 1, 200, 2, STONE); r(0, 5, 200, 2, STONE); });
const signal = (lit: boolean) => pic(14, 40, (r, g) => { r(6, 20, 2, 20, INK); box(r, 1, 0, 12, 22, COCOA); dot(g, 7, 6, 4, 4, lit ? "#8A4048" : RED); dot(g, 7, 15, 4, 4, lit ? LIGHT_BLUE : "#55607A"); });
const teller = (ch: string) => pic(46, 40, (r, g) => { box(r, 0, 0, 46, 40, STONE); r(3, 9, 40, 27, "#E6DDF8"); for (let x = 9; x < 40; x += 8) r(x, 9, 1, 18, STONE); box(r, 1, 0, 44, 10, DARK_WISTERIA); g.fillStyle = WHITE; g.font = "900 7px 'Zen Kaku Gothic New',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, 23, 5); r(16, 33, 14, 3, COCOA); });
const vault = () => pic(46, 46, (r, g) => { box(r, 0, 0, 46, 46, STONE); dot(g, 23, 23, 20, 20, "#857A80"); dot(g, 23, 23, 15, 15, STONE); r(22, 8, 2, 30, INK); r(8, 22, 30, 2, INK); dot(g, 23, 23, 5, 5, GOLD); });
const ticketStand = () => pic(16, 30, (r) => { box(r, 1, 0, 14, 16, RED); r(4, 3, 8, 3, WHITE); r(5, 10, 6, 4, CREAM); box(r, 6, 15, 4, 13, STONE); r(2, 27, 12, 3, INK); });
const screen = () => pic(56, 40, (r, g) => { box(r, 0, 0, 56, 40, DARK_WOOD); r(3, 3, 50, 34, "#F5C65A"); for (const x of [16, 29, 42]) r(x, 3, 1, 34, DARK_GOLD); r(5, 26, 28, 2, DARK_WOOD); r(8, 20, 2, 7, DARK_WOOD); for (const [x, y] of [[9, 18], [15, 22], [22, 24]]) dot(g, x, y, 6, 4, "#5B4A8C"); oval(g, 44, 12, 6, 6, CORAL); });
const armour = () => pic(26, 40, (r, g) => { r(3, 2, 3, 8, GOLD); r(20, 2, 3, 8, GOLD); dot(g, 13, 10, 9, 8, COCOA); r(8, 11, 10, 6, RED); r(10, 13, 2, 1, INK); r(14, 13, 2, 1, INK); box(r, 5, 17, 16, 14, RED); for (let y = 20; y < 30; y += 3) r(6, y, 14, 1, GOLD); box(r, 0, 18, 6, 10, COCOA); box(r, 20, 18, 6, 10, COCOA); box(r, 7, 30, 12, 6, DARK_CORAL); box(r, 3, 35, 20, 5, DARK_WOOD); });
const lantern = (lit: boolean) => pic(16, 24, (r, g) => { box(r, 2, 3, 12, 4, STONE); r(6, 0, 4, 3, INK); box(r, 4, 7, 8, 9, lit ? "#FFE39A" : "#5B4A8C"); if (lit) oval(g, 8, 11, 2, 3, CORAL); r(6, 16, 4, 5, STONE); box(r, 2, 20, 12, 4, STONE); });
const machine = () => pic(30, 46, (r, g) => { box(r, 0, 0, 30, 46, RED); r(3, 3, 24, 7, CREAM); for (let y = 13; y < 32; y += 7) for (let x = 4; x < 24; x += 8) { box(r, x, y, 7, 6, WHITE); r(x + 2, y + 2, 3, 2, [GOLD, BLUE, CORAL][y % 3]); } box(r, 6, 36, 18, 6, COCOA); void g; });
const bigPot = () => pic(30, 28, (r, g) => { box(r, 2, 14, 26, 14, STONE); r(9, 20, 12, 6, CORAL); r(12, 22, 6, 4, GOLD); dot(g, 15, 12, 14, 6, "#857A80"); dot(g, 15, 10, 11, 4, CREAM); });
const soroban = (w: number) => pic(w, 26, (r, g) => { box(r, 0, 0, w, 26, DARK_WOOD); r(3, 3, w - 6, 20, CREAM); r(3, 9, w - 6, 2, DARK_WOOD); for (let x = 7, i = 0; x < w - 4; x += 7, i++) { r(x, 3, 1, 20, STONE); oval(g, x + 0.5, 6 + (i % 2), 3, 2, COCOA); for (let k = 0; k < 3; k++) oval(g, x + 0.5, 13 + k * 3.6 + (k >= i % 3 ? 1.6 : 0), 3, 1.8, COCOA); } });
const kotatsu = () => pic(56, 28, (r, g) => { box(r, 2, 10, 52, 18, CORAL); for (let x = 8; x < 50; x += 10) r(x, 16, 4, 4, CREAM); box(r, 6, 4, 44, 9, WOOD); for (const [x, c] of [[18, GOLD], [24, GOLD], [21, GOLD]] as const) dot(g, x + (c ? 0 : 0), x === 21 ? 2 : 5, 3.4, 3, c); box(r, 34, 3, 8, 6, WHITE); });
const sink = () => pic(48, 30, (r) => { box(r, 0, 8, 48, 22, WOOD); box(r, 0, 8, 48, 6, STONE); r(6, 10, 16, 3, LIGHT_BLUE); r(12, 2, 2, 8, STONE); r(12, 2, 8, 2, STONE); for (const x of [25, 37]) r(x, 18, 8, 9, DARK_WOOD); box(r, 28, 2, 14, 7, COCOA); });
const gear = (size: number, c: string) => pic(size, size, (r, g) => { const m = size / 2; for (let a = 0; a < 8; a++) r(Math.round(m + Math.cos(a * 0.785) * (m - 3) - 2), Math.round(m + Math.sin(a * 0.785) * (m - 3) - 2), 5, 5, c); dot(g, m, m, m - 3, m - 3, c); dot(g, m, m, 3, 3, COCOA); });
const towerFace = () => pic(48, 48, (r, g) => { dot(g, 24, 24, 24, 24, GOLD); dot(g, 24, 24, 20, 20, WHITE); for (let a = 0; a < 12; a++) r(Math.round(23 + Math.cos(a * 0.5236) * 16), Math.round(23 + Math.sin(a * 0.5236) * 16), 2, 2, INK); r(23, 10, 2, 15, INK); r(23, 23, 11, 2, RED); });
const bigBell = () => pic(28, 40, (r, g) => { r(0, 0, 28, 3, DARK_WOOD); r(13, 3, 2, 5, INK); dot(g, 14, 16, 9, 9, GOLD); box(r, 5, 14, 18, 14, GOLD); r(3, 27, 22, 3, DARK_GOLD); r(13, 30, 2, 8, COCOA); oval(g, 14, 38, 3, 2, COCOA); });
const ladder = () => pic(20, 56, (r) => { r(2, 0, 3, 56, DARK_WOOD); r(15, 0, 3, 56, DARK_WOOD); for (let y = 4; y < 54; y += 7) r(4, y, 12, 2, WOOD); });
const fusuma = () => pic(92, 48, (r, g) => { box(r, 0, 0, 92, 48, DARK_WOOD); for (const x of [3, 47]) { r(x, 3, 42, 42, CREAM); oval(g, x + 21, 46, 18, 12, LILAC); dot(g, x + (x < 40 ? 36 : 6), 25, 2.4, 2.4, COCOA); } });
const futonBed = (c: string) => pic(30, 46, (r) => { box(r, 0, 0, 30, 46, WHITE); box(r, 6, 3, 18, 9, CREAM); box(r, 1, 16, 28, 29, c); for (let y = 20; y < 42; y += 9) for (let x = 5; x < 25; x += 9) r(x, y, 3, 3, CREAM); });
const arrowBoard = (text: string, left: boolean) => pic(52, 16, (r, g) => { box(r, left ? 8 : 0, 0, 44, 16, "#E9CB8E"); for (let j = 0; j < 8; j++) { const x = left ? 8 - j : 43 + j; r(x, j, 1, 16 - j * 2, INK); if (j < 7) r(x, j + 1, 1, 14 - j * 2, "#E9CB8E"); } g.fillStyle = INK; g.font = "900 8px 'Zen Kaku Gothic New',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 26, 8.5); });
const sawhorse = () => pic(46, 22, (r) => { box(r, 0, 4, 46, 7, WOOD); r(2, 1, 30, 3, "#E9CB8E"); for (const x of [6, 36]) { r(x, 10, 3, 12, DARK_WOOD); r(x + 4, 10, 2, 12, DARK_WOOD); } r(34, 0, 10, 3, STONE); });
const globe = () => pic(22, 32, (r, g) => { dot(g, 11, 11, 11, 11, LIGHT_BLUE); oval(g, 8, 8, 4, 3, CREAM); oval(g, 14, 15, 4, 3, CREAM); r(10, 22, 2, 6, DARK_GOLD); box(r, 3, 27, 16, 5, DARK_WOOD); });
const scroll = (text: string) => pic(18, 40, (r, g) => { r(0, 0, 18, 3, DARK_WOOD); box(r, 2, 2, 14, 36, CREAM); r(0, 37, 18, 3, DARK_WOOD); g.fillStyle = INK; g.font = "700 10px 'Zen Kaku Gothic New','Noto Sans JP',serif"; g.textAlign = "center"; g.textBaseline = "middle"; [...text].forEach((c, i) => g.fillText(c, 9, 10 + i * 11)); });

/* A kanji word as a choice, "kanji|reading". */
const kq = (ja: string, romaji: string, en: string) => K(ja, romaji, en);
/** Talk for the people who are not in the app's talk lists under this house. */
const chatter = (a: [string, string], right: [string, string], wrong: [string, string][]): TalkLine => ({ text: L(...a), right: L(...right), wrong: [L(...wrong[0]), L(...wrong[1])] });
const open = (a: [string, string], x: [string, string], xt: [string, string], y: [string, string], yt: [string, string]): TalkLine => ({ text: L(...a), answers: [{ reply: L(...x), then: L(...xt) }, { reply: L(...y), then: L(...yt) }] });

/* ── The houses ── */
const dumplings: RoomMaker = (game) => {
  const h = house(game, "dumplings", { w: 256, h: 190, floor: ["#D9C3A5", "#CFB897"], wall: "#F3DCC0", host: { name: "だんごや (dumpling seller)", x: 180, y: 94, at: [180, 118], hello: L("おだんご、いかが_です_か。", "How about some dumplings?") } });
  h.flat(noren(64, "#7657B8", "だんご"), 180, 24);
  h.word(0, 30, 44); h.word(1, 62, 44); h.word(2, 94, 44);
  h.lettersBoard(236);
  h.solid(counter(72, WOOD, DARK_WOOD), 180, 104);
  h.on(dango(3), 166, 104, 16); h.on(pic(20, 10, (r) => { box(r, 0, 0, 20, 10, STONE); for (let x = 3; x < 17; x += 4) r(x, 3, 2, 4, CORAL); }), 202, 104, 16);
  h.solid(umbrella(), 44, 116, 6);
  h.solid(redBench(), 58, 130, 8); h.solid(redBench(), 58, 172, 8); h.solid(redBench(), 196, 164, 8);
  h.solid(vase(PINK, DARK_WOOD), 236, 92, 6);
  const stick = h.ware("dango", "だんご", "dango", "a stick of dumplings", 120, dango(1));
  const order = () => {
    let n = 1;
    h.run([
      h.choose(kq("なんぼん ですか。", "nanbon desu ka", "How many sticks?"), ["一本|ippon, one stick", "二本|nihon, two sticks", "三本|sanbon, three sticks"], (t) => (n = t === "一本" ? 1 : t === "二本" ? 2 : 3)),
      h.choose(L("あじ_は？", "Which flavour?"), ["みたらし|mitarashi, sweet soy glaze", "あんこ|anko, bean paste", "さんしょく|sanshoku, three colours"]),
      () => h.quiz(kq(`${["一", "二", "三"][n - 1]}は なんと よみますか。`, "wa nan to yomimasu ka", "How is this number read?"), `${["いち", "に", "さん"][n - 1]}|${read(n)}`, [`${["に", "さん", "いち"][n - 1]}|${read((n % 3) + 1)}`, "し|shi"]),
    h.one(
      h.ask("おだんご_は どんな かたち？", "What shape are dango?", "まるい|marui, round", "しかくい|shikakui, square", "ながい|nagai, long"),
      h.ask("「あんこ」_は なに_で できて います_か。", "What is anko made from?", "あずき|azuki, red beans", "こめ|kome, rice", "さかな|sakana, fish"),
      h.quiz(kq("「三」と「一」、大きいのは どちらですか。", "dochira ga ookii desu ka", "Which number is bigger, 三 or 一?"), "三|san, three", ["一|ichi, one"]),
      h.ask("おだんご_を たべます。なん_と いいますか。", "You are about to eat. What do you say?", "いただきます|itadakimasu", "ごちそうさま|gochisousama, said after", "ただいま|tadaima, I'm home"),
    ),
    ], () => h.till(120 * n, () => { game.give(stick.id!, n); h.reward(L("はい、どうぞ。ベンチ_で どうぞ。", "Here you are. Enjoy them on the bench."), 150 + 120 * n); }));
  };
  h.spot(58, 184, "Sit", "ベンチ", () => { if (game.take("houses.dango")) { game.chime("pickup"); h.say(L("おいしい！", "Delicious!")); game.toast("Tama ate a stick of dango."); } else h.say(L("おだんご_を かって、ここ_で どうぞ。", "Buy dumplings and eat them here.")); }, { mark: 146 });
  h.host(["ちゅうもん", "chuumon, order dumplings", order], yomi(h, "dumplings"));
  return h.room;
};

const mountain: RoomMaker = (game) => {
  const h = house(game, "mountain", { w: 260, h: 196, floor: ["#A9755A", "#9E6B52"], wall: "#C08A5A", host: { name: "やまの ガイド (mountain guide)", x: 196, y: 110, at: [196, 134], hello: L("やあ、いらっしゃい。やま_へ いきます_か。", "Hello. Are you off to the mountain?") } });
  h.word(0, 40, 44); h.word(1, 88, 44);
  h.flat(window_(44, 30), 196, 42);
  h.lettersBoard(138);
  h.solid(counter(46, WOOD, DARK_WOOD), 196, 118);
  h.on(pic(22, 14, (r) => { box(r, 0, 0, 22, 14, CREAM); r(3, 4, 16, 1, BLUE); r(5, 8, 12, 1, CORAL); }), 196, 118, 16);
  h.solid(irori(), 82, 134, 16);
  h.flat(cushion(RED), 46, 134); h.flat(cushion(DARK_WISTERIA), 118, 134);
  h.solid(pack(RED), 236, 90, 8); h.solid(pack(BLUE), 218, 90, 8); h.solid(pack(GOLD), 22, 92, 8);
  h.word(2, 30, 168);
  h.solid(post("山"), 164, 176, 6); h.solid(post("川"), 200, 176, 6); h.solid(post("木"), 236, 176, 6);
  const climb = () => h.run([
    h.one(
      h.ask("なに_を もって いきます_か。", "What will you take?", "みずと ちず|mizu to chizu, water and a map", "まくら|makura, a pillow", "テレビ|terebi, a television"),
      h.ask("なに_を はいて いきます_か。", "What will you wear on your feet?", "とざんぐつ|tozangutsu, hiking boots", "スリッパ|surippa, slippers", "げた|geta, wooden sandals"),
      h.ask("やま_で ゴミ_は どう します_か。", "What do you do with rubbish on a mountain?", "もって かえる|motte kaeru, take it home", "すてる|suteru, throw it away", "うめる|umeru, bury it"),
    ),
    ...h.some(3,
          h.quiz(kq("みちに この字が あります。「川」", "michi ni kono ji ga arimasu", "The path is marked 川. Which is it?"), "かわ|kawa, a river", ["やま|yama, a mountain", "き|ki, a tree"]),
        h.quiz(kq("大きい「木」が あります。", "ookii ... ga arimasu", "There is a big 木. What is it?"), "き|ki, a tree", ["ひ|hi, fire", "みず|mizu, water"]),
        h.quiz(kq("ちょうじょうは どれですか。", "choujou wa dore desu ka", "The top of the path is a mountain. Which is it?"), "山|yama, a mountain", ["川|kawa, a river", "木|ki, a tree"]),
        h.quiz(kq("「土」の みちです。あしもとは？", "... no michi desu. ashimoto wa?", "The path is 土. What is underfoot?"), "つち|tsuchi, earth", ["みず|mizu, water", "いし|ishi, stone"]),
        h.quiz(kq("かんばんに「火」と バツ。なにが だめ？", "kanban ni ... to batsu. nani ga dame?", "A sign shows 火 crossed out. What is not allowed?"), "ひ|hi, fire", ["き|ki, a tree", "みず|mizu, water"]),
        h.quiz(kq("のどが かわいた。どの字を さがす？", "nodo ga kawaita. dono ji o sagasu?", "You are thirsty. Which sign do you look for?"), "水|mizu, water", ["火|hi, fire", "土|tsuchi, earth"]),
        h.ask("きゅうな さかみち。どう あるきます_か。", "A steep slope. How do you walk?", "ゆっくり|yukkuri, slowly", "はしって|hashitte, running", "ねながら|nenagara, lying down"),
    ),
    h.quiz(L("ついた！なん_と さけびます_か。", "You're at the top! What do you shout?"), "やっほー！|yahhoo, yoo-hoo!", ["おやすみ|oyasumi", "ごめんなさい|gomen nasai"]),
  ], () => h.reward(L("おつかれさま！いい けしき_でした_ね。", "Well done! What a view."), 250));
  h.spot(82, 150, "Warm", "いろり", () => h.say(L("あたたかい_ね。", "It's warm.")), { mark: 90 });
  h.spot(200, 188, "Climb", "みち", climb, { mark: 140 });
  h.host(["のぼる", "noboru, climb together", climb], yomi(h, "mountain"));
  return h.room;
};

const pottery: RoomMaker = (game) => {
  const h = house(game, "pottery", { w: 268, h: 196, floor: ["#C9A079", "#BD946E"], wall: "#FFE3C2", host: { name: "とうげいか (potter)", x: 140, y: 108, at: [140, 130], hello: L("いらっしゃい。ちゃわん_を つくります_か。", "Welcome. Shall we make a tea bowl?") } });
  h.flat(pots(), 56, 46);
  h.flat(window_(36, 26), 134, 38);
  h.lettersBoard(182);
  h.solid(kiln(), 232, 100, 18);
  h.solid(wheel(), 108, 120, 10);
  h.word(0, 36, 100); h.word(1, 196, 104); h.word(2, 44, 156);
  h.solid(sack(DARK_WOOD), 22, 180, 8); h.solid(sack(DARK_WOOD), 42, 184, 8);
  h.solid(table(56, WOOD, 14), 216, 166, 10);
  for (const [x, c] of [[200, BLUE], [216, CREAM], [232, "#C9802C"]] as const) h.on(pic(12, 9, (r, g) => { dot(g, 6, 5, 6, 4, c); r(2, 1, 8, 2, COCOA); }), x, 166, 13);
  h.room.draw = (g, t) => { g.fillStyle = "#FFB938"; g.fillRect(226 + Math.round(Math.sin(t * 9) * 2), 85 - (Math.floor(t * 6) % 3), 4, 5); };
  const bowl = h.ware("chawan", "ちゃわん", "chawan", "a tea bowl", 800, pic(16, 11, (r, g) => { dot(g, 8, 5, 8, 6, BLUE); r(1, 1, 14, 3, COCOA); r(5, 7, 4, 1, CREAM); }));
  const throwBowl = () => h.run([
    h.one(
      h.quiz(kq("まず、「土」を こねます。「土」は？", "mazu ... o konemasu. ... wa?", "First knead the 土. Which is it?"), "つち|tsuchi, earth", ["みず|mizu, water", "ひ|hi, fire"]),
      h.quiz(kq("ねんどは どの字ですか。", "nendo wa dono ji desu ka", "Clay comes from which of these?"), "土|tsuchi, earth", ["木|ki, a tree", "月|tsuki, the moon"]),
    ),
    h.one(
      h.quiz(kq("ろくろを まわします。「水」を すこし。", "rokuro o mawashimasu. ... o sukoshi.", "Spin the wheel and add a little 水."), "みず|mizu, water", ["ひ|hi, fire", "つち|tsuchi, earth"]),
      h.ask("ろくろ_は どう うごきます_か。", "How does the wheel move?", "まわる|mawaru, it spins", "とぶ|tobu, it flies", "ねる|neru, it sleeps"),
    ),
    h.choose(L("どんな かたち_に します_か。", "What shape?"), ["まるい|marui, round", "ふかい|fukai, deep", "ひろい|hiroi, wide"]),
    h.one(
      h.quiz(kq("さいごに「火」で やきます。「火」は？", "saigo ni ... de yakimasu. ... wa?", "Last we fire it with 火. Which is it?"), "ひ|hi, fire", ["き|ki, a tree", "つき|tsuki, the moon"]),
      h.ask("やいた ちゃわん_は どう_です_か。", "A bowl just out of the kiln is...?", "あつい|atsui, hot", "つめたい|tsumetai, cold", "やわらかい|yawarakai, soft"),
      h.ask("ちゃわん_で なに_を のみます_か。", "What do you drink from a tea bowl?", "おちゃ|ocha, tea", "しょうゆ|shouyu, soy sauce", "インク|inku, ink"),
    ),
  ], () => { game.give(bowl.id!); h.reward(L("いい ちゃわん_が できました！どうぞ。", "A fine tea bowl! It's yours."), 180); });
  h.spot(108, 134, "Make", "ろくろ", throwBowl, { mark: 84 });
  h.host(["つくる", "tsukuru, make a tea bowl", throwBowl], yomi(h, "pottery"));
  return h.room;
};

const moon: RoomMaker = (game) => {
  const h = house(game, "moon", { w: 264, h: 192, floor: ["#5E4A8C", "#564384"], wall: "#7657B8", host: { name: "ほしみの ひと (moon watcher)", x: 74, y: 112, at: [74, 134], hello: L("こんばんは。つき_が きれい_です_よ。", "Good evening. The moon is lovely.") } });
  h.flat(moonWindow(), 132, 52);
  h.word(0, 30, 44); h.word(1, 66, 44); h.word(2, 198, 44);
  h.lettersBoard(238);
  h.flat(tatami(120, 64, DARK_WISTERIA), 132, 134);
  h.solid(dangoPile(), 132, 92, 10);
  h.solid(pampas(), 162, 92, 8);
  h.solid(paperLamp(), 30, 100, 6); h.solid(paperLamp(), 236, 100, 6);
  h.flat(cushion(GOLD), 108, 124); h.flat(cushion(GOLD), 156, 124);
  h.solid(table(40, DARK_WOOD), 208, 150, 9);
  h.on(pic(30, 16, (r) => { box(r, 0, 3, 24, 9, STONE); r(23, 1, 6, 12, INK); r(8, 12, 3, 4, DARK_WOOD); }), 208, 150, 12);
  h.solid(vase(WHITE, DARK_WOOD), 28, 176, 6);
  const gaze = () => {
    const sky: [string, string, string][] = [["日", "ひ", "sun"], ["月", "つき", "moon"], ["雨", "あめ", "rain"]];
    h.run(shuffled(sky).map(([ch, yomiKana, en]): Step => ({ q: kq(yomiKana, yomiKana === "ひ" ? "hi" : yomiKana === "つき" ? "tsuki" : "ame", en), listen: true, ask: "Which one did you hear?", hint: `It means "${en}".`, c: sky.map((s) => ({ t: s[0], s: s[2], ok: s[0] === ch })) })),
      () => h.reward(L("そら_が よく わかります_ね。", "You know the sky well."), 160));
  };
  const wish = () => h.run([h.choose(L("ながれぼし！なに_を おねがいします_か。", "A shooting star! What do you wish for?"), ["さかな|sakana, fish", "ともだち|tomodachi, friends", "にほんご|nihongo, Japanese"])], () => { game.chime("bell"); h.say(L("きっと かないます_よ。", "I'm sure it will come true.")); });
  h.spot(132, 108, "Offer", "おだんご", wish, { mark: 62 });
  h.spot(208, 164, "Look", "そら", gaze, { mark: 122 });
  h.host(["そら", "sora, name what is in the sky", gaze], ["ねがい", "negai, make a wish", wish], yomi(h, "moon"));
  return h.room;
};

const photo: RoomMaker = (game) => {
  const h = house(game, "photo", { w: 268, h: 196, floor: ["#C9B6EF", "#BDA9E8"], wall: "#FFF3DC", host: { name: "しゃしんや (photographer)", x: 188, y: 138, at: [188, 158], hello: L("いらっしゃいませ。しゃしん_を とります_か。", "Welcome. Shall I take your photo?") } });
  h.word(0, 172, 44); h.word(1, 202, 44); h.word(2, 232, 44);
  h.lettersBoard(132);
  let set = backdrop(LIGHT_BLUE);
  const drop = { img: set, x: 56, base: 72, flat: true };
  h.room.things.push(drop);
  h.solid(stool(GOLD), 56, 94, 6);
  h.solid(studioLamp(), 20, 112, 8); h.solid(studioLamp(), 108, 92, 8);
  h.solid(camera(), 72, 150, 8);
  h.solid(counter(46, WOOD, DARK_WISTERIA), 188, 146);
  h.on(register(), 198, 146, 16);
  h.solid(pic(44, 34, (r, g) => { box(r, 0, 0, 44, 34, DARK_WOOD); for (const [x, y] of [[4, 4], [24, 4], [4, 18], [24, 18]]) { box(r, x, y, 16, 12, CREAM); dot(g, x + 8, y + 5, 3, 3, [CORAL, WISTERIA, GOLD, PINK][(x + y) % 4]); r(x + 4, y + 8, 8, 3, BLUE); } }), 238, 106, 10);
  let flash = 0;
  h.room.update = (dt) => { if (flash > 0) flash -= dt; };
  h.room.draw = (g) => { if (flash > 0) { g.fillStyle = `rgba(255,255,255,${Math.min(1, flash * 2)})`; g.fillRect(0, 0, 268, 196); } };
  const print = h.ware("shashin", "しゃしん", "shashin", "a photo of Tama", 500, frame(16, 14, CREAM, (r, g) => { dot(g, 8, 7, 4, 4, WHITE); r(5, 2, 2, 2, CORAL); r(9, 2, 2, 2, COCOA); r(6, 6, 1, 2, INK); r(9, 6, 1, 2, INK); }));
  const shoot = () => h.run([
    h.one(
      h.quiz(kq("「子」の しゃしんです。だれの しゃしん？", "... no shashin desu. dare no shashin?", "A photo marked 子. Whose is it?"), "こども|kodomo, a child", ["おとな|otona, a grown-up", "いぬ|inu, a dog"]),
      h.quiz(kq("「男」の人は どれですか。", "... no hito wa dore desu ka", "Who is 男の人?"), "おとこの ひと|otoko no hito, a man", ["おんなの ひと|onna no hito, a woman", "こども|kodomo, a child"]),
      h.quiz(kq("「女」の人は どれですか。", "... no hito wa dore desu ka", "Who is 女の人?"), "おんなの ひと|onna no hito, a woman", ["おとこの ひと|otoko no hito, a man", "こども|kodomo, a child"]),
      h.quiz(kq("「人」が 二人 います。「人」は？", "... ga futari imasu. ... wa?", "Two people. How is 人 read?"), "ひと|hito, person", ["いぬ|inu, dog", "き|ki, tree"]),
    ),
    h.choose(L("うしろ_の いろ_は？", "Which colour behind you?"), ["そらいろ|sorairo, sky blue", "ピンク|pinku, pink", "きいろ|kiiro, yellow"], (t) => { drop.img = set = backdrop(t === "ピンク" ? PINK : t === "きいろ" ? "#FFD98A" : LIGHT_BLUE); }),
    h.choose(L("ポーズ_は？", "What pose?"), ["ピース|piisu, peace sign", "にっこり|nikkori, a big smile", "ジャンプ|janpu, a jump"]),
    h.quiz(L("とります_よ。はい、…？", "Here we go. Say...?"), "チーズ！|chiizu, cheese!", ["バター！|bataa, butter!", "ミルク！|miruku, milk!"]),
  ], () => { flash = 0.6; game.chime("coin"); h.till(500, () => { game.give(print.id!); h.reward(L("いい しゃしん_です_ね！どうぞ。", "A lovely photo! Here you are."), 620); }); });
  h.spot(56, 108, "Pose", "しゃしん", shoot, { mark: 44 });
  h.host(["とる", "toru, have a photo taken (¥500)", shoot], yomi(h, "photo"));
  return h.room;
};

const school: RoomMaker = (game) => {
  const h = house(game, "school", { w: 296, h: 212, floor: ["#C9945F", "#BE8955"], wall: "#FFF3DC", host: { name: "せんせい (teacher)", x: 148, y: 82, at: [148, 100], hello: L("おはよう ございます。じゅぎょう_を はじめましょう。", "Good morning. Let's start the lesson.") } });
  const board = { img: blackboard(["学校（がっこう）", "本（ほん）を よみます"]), x: 148, base: 46, flat: true };
  h.room.things.push(board);
  h.word(0, 196, 84, "table"); h.word(1, 226, 44); h.word(2, 262, 44);
  h.flat(window_(36, 30), 24, 40);
  h.lettersBoard(70, 18);
  for (const y of [132, 168]) for (const x of [52, 98, 198, 244]) { h.solid(desk(), x, y, 9); h.flat(stool(WOOD), x, y + 11); }
  h.solid(globe(), 100, 84, 8);
  h.solid(books(34, 40), 26, 94, 10);
  const lesson = () => {
    const show = (a: string, b: string) => (board.img = blackboard([a, b]));
    h.run([
      ...h.some(2, 0, 1, 2, 3, 4).sort().map((i) => [
        h.ask("「きりつ」。どう します_か。", "\"Kiritsu\". What do you do?", "たちます|tachimasu, stand up", "すわります|suwarimasu, sit down", "ねます|nemasu, sleep"),
        h.ask("「れい」。どう します_か。", "\"Rei\". What do you do?", "おじぎ します|ojigi shimasu, bow", "はしります|hashirimasu, run", "うたいます|utaimasu, sing"),
        h.ask("「ちゃくせき」。どう します_か。", "\"Chakuseki\". What do you do?", "すわります|suwarimasu, sit down", "かえります|kaerimasu, go home", "たちます|tachimasu, stand up"),
        h.ask("しゅっせき_を とります。「たま_さん」。", "Taking the register. \"Tama-san.\"", "はい！|hai, here!", "いいえ|iie, no", "さようなら|sayounara, goodbye"),
        h.ask("しつもん_が あります。どう します_か。", "You have a question. What do you do?", "てを あげます|te o agemasu, raise your hand", "ねます|nemasu, sleep", "かえります|kaerimasu, go home"),
      ][i]),
      ...h.some<() => Step>(2,
        () => { show("学生", "これは なに？"); return h.quiz(kq("「学生」は だれですか。", "... wa dare desu ka", "Who is a 学生?"), "べんきょうする 人|benkyou suru hito, a person who studies", ["パンを うる 人|pan o uru hito, a bread seller", "でんしゃの 人|densha no hito, a train worker"]); },
        () => { show("日本", "よみかたは？"); return h.quiz(kq("「日本」は なんと よみますか。", "... wa nan to yomimasu ka", "How is 日本 read?"), "にほん|nihon, Japan", ["ひもと|himoto", "にちげつ|nichigetsu"]); },
        () => { show("学校", "どんな ところ？"); return h.quiz(kq("「学校」は どんな ところですか。", "... wa donna tokoro desu ka", "What is a 学校?"), "べんきょうする ところ|benkyou suru tokoro, a place to study", ["ねる ところ|neru tokoro, a place to sleep", "およぐ ところ|oyogu tokoro, a place to swim"]); },
        () => { show("先生", "よみかたは？"); return h.quiz(kq("「先生」は なんと よみますか。", "... wa nan to yomimasu ka", "How is 先生 read?"), "せんせい|sensei, teacher", ["がくせい|gakusei, student", "せんしゅ|senshu, player"]); },
        () => { show("本", "なに？"); return h.quiz(kq("「本」は どれですか。", "... wa dore desu ka", "Which of these is a 本?"), "よむ もの|yomu mono, a thing you read", ["たべる もの|taberu mono, a thing you eat", "はく もの|haku mono, a thing you wear on your feet"]); },
      ),
    ], () => { show("よく できました", "◎"); game.chime("bell"); h.reward(L("きょう_の じゅぎょう_は おわり_です。", "That's the end of today's lesson.")); });
  };
  h.spot(98, 150, "Sit", "せき", lesson, { mark: 110 });
  h.host(["じゅぎょう", "jugyou, join the lesson", lesson], yomi(h, "school"));
  return h.room;
};

const trains: RoomMaker = (game) => {
  const h = house(game, "trains", { w: 300, h: 206, floor: ["#A89CA2", "#9D9197"], wall: "#D9D0E8", host: { name: "うんてんし (train driver)", x: 236, y: 140, at: [236, 160], hello: L("でんしゃ_の しゃこ_へ ようこそ！", "Welcome to the train shed!") } });
  h.lettersBoard(24);
  h.flat(noticeBoard(40, 26), 270, 38);
  h.flat(rails(), 130, 108);
  h.solid(trainCar(), 130, 106, 30);
  let sig = signal(false);
  const light = h.put(sig, 260, 104, [10, 8]);
  h.word(0, 40, 150); h.word(1, 118, 168); h.word(2, 184, 172);
  h.solid(crate(STONE, 28), 272, 190); h.solid(barrel(DARK_WISTERIA), 24, 192, 10);
  const inspect = () => h.run([
    h.one(
      h.quiz(kq("まず「電気」を つけます。「電気」は？", "mazu ... o tsukemasu. ... wa?", "First switch on the 電気. What is it?"), "でんき|denki, the lights", ["てんき|tenki, the weather", "げんき|genki, health"]),
      h.quiz(kq("「電車」は なんと よみますか。", "... wa nan to yomimasu ka", "How is 電車 read?"), "でんしゃ|densha, a train", ["でんわ|denwa, a telephone", "じてんしゃ|jitensha, a bicycle"]),
      h.quiz(kq("「車」は なんと よみますか。", "... wa nan to yomimasu ka", "How is 車 read on its own?"), "くるま|kuruma, a car", ["ふね|fune, a boat", "うま|uma, a horse"]),
    ),
    () => h.quiz(L("しんごう_を ゆび_で さして…", "Point at the signal and call out..."), "しんごう、よし！|shingou yoshi, signal all clear", ["しんごう、おやすみ！|shingou oyasumi, signal good night", "しんごう、たかい！|shingou takai, signal expensive"]),
    h.quiz(L("ドア_を しめます。なん_と いいます_か。", "Closing the doors. What do you say?"), "ドアが しまります|doa ga shimarimasu, the doors are closing", ["ドアが あまいです|doa ga amai desu, the door is sweet", "ドアを たべます|doa o tabemasu, I eat the door"]),
    () => { light.img = sig = signal(true); return h.quiz(L("あおしんごう_です。どう します_か。", "The signal is clear. What now?"), "しゅっぱつ！|shuppatsu, depart!", ["とまれ！|tomare, stop!", "おやすみ|oyasumi"]); },
    h.one(
      h.ask("もうすぐ えき_です。どう します_か。", "The train is coming into a station. What do you do?", "とまります|tomarimasu, we stop", "はしります|hashirimasu, we run", "うたいます|utaimasu, we sing"),
      h.ask("おきゃくさん_が わすれもの！だれ_に いいます_か。", "A passenger left something behind. Who do you tell?", "えきいん|ekiin, the station staff", "パンや|panya, the baker", "ゆうびんや|yuubinya, the postman"),
      h.ask("つぎ_は しゅうてん_です。", "Next is the last stop. What is a shuuten?", "さいごの えき|saigo no eki, the last station", "はじめの えき|hajime no eki, the first station", "まんなかの えき|mannaka no eki, the middle station"),
    ),
  ], () => { light.img = signal(false); game.chime("bell"); h.reward(L("りっぱ_な うんてんし_です！", "You're a fine driver!"), 250); });
  h.spot(160, 120, "Drive", "うんてん", inspect, { mark: 52 });
  h.host(["てんけん", "tenken, check and drive the train", inspect], yomi(h, "trains"));
  return h.room;
};

const bank: RoomMaker = (game) => {
  const h = house(game, "bank", { w: 300, h: 208, floor: ["#E6DDF0", "#DBD0E8"], wall: "#FFF6E6", host: { name: "ぎんこういん (bank clerk)", x: 112, y: 92, at: [112, 122], hello: L("いらっしゃいませ。ばんごうふだ_を おとり ください。", "Welcome. Please take a number ticket.") } });
  h.flat(sign("ぎんこう 円（えん）", "#4F7BD9", "#FFFFFF"), 112, 16);
  h.flat(vault(), 260, 52);
  h.word(0, 30, 96); h.word(1, 30, 144); h.word(2, 272, 100);
  h.lettersBoard(200);
  h.flat(teller("まどぐち 1"), 70, 58); h.flat(teller("まどぐち 2"), 154, 58);
  h.solid(counter(150, "#E9CB8E", DARK_WOOD, 20), 112, 108, 14);
  h.solid(ticketStand(), 222, 162, 8);
  for (const y of [152, 186]) for (const x of [52, 72, 92]) h.flat(stool(DARK_WISTERIA), x, y);
  const boardImg = (n: string) => sign(`ただいま ${n}`, "#4B2A20", "#FFB938");
  const number = { img: boardImg("--"), x: 200, base: 16, flat: true };
  h.room.things.push(number);
  const counts: Record<number, string> = { 1: "いちばん", 2: "にばん", 3: "さんばん", 4: "よんばん", 5: "ごばん", 6: "ろくばん", 7: "ななばん", 8: "はちばん" };
  let ticket = 0, called = false;
  const take = () => {
    if (ticket) return h.say(L(`${counts[ticket]}_の ふだ_を もって います_ね。`, "You already have your ticket."));
    ticket = 1 + Math.floor(Math.random() * 8);
    called = false;
    game.chime("pickup");
    number.img = boardImg(String(ticket));
    game.toast(`Your ticket: ${ticket} (${counts[ticket]}). Listen for the call at the window.`);
    h.say(L("しょうしょう おまち ください。", "Please wait a moment."));
  };
  const account = () => Number(game.save.flags["houses.bank"] ?? 0);
  const move = (yen: number) => { game.save.flags["houses.bank"] = account() + yen; game.keep(); };
  const window1 = () => {
    game.menu("ごようけんは？", [
      { label: "あずける", sub: "azukeru, deposit 500 yen", end: "¥500", pick: () => { if (!game.pay(500)) return game.toast("Not enough money to deposit."); move(500); game.chime("coin"); window1(); } },
      { label: "ひきだす", sub: "hikidasu, withdraw 500 yen", end: "¥500", disabled: account() < 500, pick: () => { move(-500); game.earn(500); game.chime("coin"); window1(); } },
      { label: "りょうがえ", sub: "ryougae, change a 千円 note", pick: change },
      { label: "おわり", sub: "owari, finished", pick: () => { ticket = 0; number.img = boardImg("--"); game.closeMenu(); h.say(L("ありがとう ございました。", "Thank you very much.")); } },
    ], `goyouken wa? / Your savings: ¥${account()}`);
    game.speak("ごようけんは？");
  };
  const change = () => h.run([
    h.one(
      h.quiz(kq("千円を 百円の コインに します。なんまい ですか。", "sen en o hyaku en no koin ni shimasu. nanmai desu ka", "1,000 yen into 100-yen coins: how many?"), "十まい|juumai, ten", ["百まい|hyakumai, a hundred", "五まい|gomai, five"]),
      h.quiz(kq("百円を 十円の コインに します。なんまい ですか。", "hyaku en o juu en no koin ni shimasu. nanmai desu ka", "100 yen into 10-yen coins: how many?"), "十まい|juumai, ten", ["百まい|hyakumai, a hundred", "五まい|gomai, five"]),
      h.quiz(kq("千円を 五百円の コインに します。なんまい ですか。", "sen en o gohyaku en no koin ni shimasu. nanmai desu ka", "1,000 yen into 500-yen coins: how many?"), "二まい|nimai, two", ["五まい|gomai, five", "十まい|juumai, ten"]),
    ),
    () => {
      const n = 2 + Math.floor(Math.random() * 7), num = (k: number) => ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"][k];
      const unit = h.one<[string, number]>(["百", 100], ["千", 1000]);
      return h.quiz(kq(`${unit[0]}円が ${num(n)}まいです。いくら ですか。`, "ikura desu ka", `${unit[1].toLocaleString("en-US")}-yen pieces, ${n} of them: how much?`), `${num(n)}${unit[0]}円|${yenRead(n * unit[1])}`, [`${num(n)}${unit[0] === "百" ? "千" : "百"}円|${yenRead(n * (unit[0] === "百" ? 1000 : 100))}`, `${num(n)}円|${yenRead(n)}`]);
    },
  ], () => { h.reward(L("はい、ぴったり_です。", "Yes, exactly right."), 200); });
  const windowCall = () => {
    if (!ticket) return h.say(L("さきに ばんごうふだ_を おとり ください。", "Please take a number ticket first."));
    if (called) return window1();
    const wrong = shuffled(Object.keys(counts).map(Number).filter((n) => n !== ticket)).slice(0, 2);
    h.run([{ q: L(`${counts[ticket]}_の おきゃくさま、どうぞ。`, "A number is called. Which one was it?"), listen: true, hint: `Your ticket says ${ticket}: ${counts[ticket]}.`, c: [ticket, ...wrong].map((n) => ({ t: `${n}`, ok: n === ticket })) }], () => { called = true; window1(); });
  };
  h.spot(222, 176, "Take", "ばんごうふだ", take, { mark: 126 });
  h.host(["まどぐち", "madoguchi, go to the window", windowCall], yomi(h, "bank"));
  return h.room;
};

const castle: RoomMaker = (game) => {
  const h = house(game, "castle", { w: 300, h: 220, floor: ["#C9945F", "#BE8955"], wall: "#F3DCC0", host: { name: "とのさま (lord)", x: 150, y: 84, at: [150, 102], hello: L("わし_の しろ_へ よく きた。", "Welcome to my castle.") } });
  h.flat(screen(), 100, 48); h.flat(screen(), 200, 48);
  h.word(2, 150, 44); // north, on the far wall
  h.word(1, 56, 44); h.word(0, 244, 44);
  h.flat(tatami(160, 112, RED), 150, 190);
  h.flat(cushion(RED), 150, 92);
  h.solid(armour(), 28, 106, 10); h.solid(armour(), 272, 106, 10);
  h.lettersBoard(212, 122, 130);
  const spots: [string, string, string, number, number][] = [["北", "きた", "kita, north", 98, 92], ["南", "みなみ", "minami, south", 98, 196], ["西", "にし", "nishi, west", 34, 156], ["東", "ひがし", "higashi, east", 266, 156]];
  const lamps = spots.map(([ch, , , x, y]) => { const t = h.put(lantern(false), x, y, [12, 7]); h.flat(sign(ch), x, y + 14 > 218 ? 218 : y + 14); return t; });
  let order: number[] = [], at = 0;
  const call = () => {
    const [ch, kana, ro] = spots[order[at]];
    h.say(kq(`${ch}（${kana}）の とうろうを つけよ！`, `${ro.split(",")[0]} no tourou o tsukeyo!`, `Light the ${ro.split(", ")[1]} lantern!`));
  };
  const begin = () => { game.closeMenu(); order = shuffled([0, 1, 2, 3]); at = 0; lamps.forEach((l) => (l.img = lantern(false))); game.toast("Walk to the lantern the lord names. North is up."); call(); };
  spots.forEach(([ch, kana, ro, x, y], i) => h.spot(x, y + 9, "Light", ch, () => {
    if (!order.length) return h.say(kq(`これは ${ch}（${kana}）の とうろうです。`, `kore wa ${ro.split(",")[0]} no tourou desu`, `This is the ${ro.split(", ")[1]} lantern.`));
    if (order[at] !== i) { game.chime("bad"); return call(); }
    lamps[i].img = lantern(true);
    game.chime("good");
    if (++at < 4) return call();
    order = [];
    h.reward(L("あっぱれ！ぜんぶ ついた_ぞ。", "Splendid! All are lit."), 300);
  }, { mark: y - 28 }));
  h.host(["めいれい", "meirei, take the lord's orders", begin], yomi(h, "castle"));
  return h.room;
};

/* ── The eight further along ── */
const sevens: RoomMaker = (game) => {
  const h = house(game, "sevens", { w: 280, h: 200, floor: ["#A9755A", "#A06D53"], wall: "#FFE3C2", host: { name: "そばや (noodle cook)", x: 156, y: 92, at: [156, 120], hello: L("へい、いらっしゃい！しょっけん_を おねがいします。", "Welcome! Your meal ticket, please."), talk: [
    open(["おそば_と おうどん、どっち_が すき？", "Soba or udon?"], ["そば_です。", "Soba."], ["いい_ね！うち_の じまん_だ_よ。", "Great! It's our pride."], ["うどん_です。", "Udon."], ["うどん_も ある_よ！", "We have udon too!"]),
    chatter(["あつい_から き_を つけて！", "It's hot, be careful!"], ["はい、ありがとう。", "Yes, thanks."], [["はい、おやすみ。", "Yes, good night."], ["はい、いって きます。", "Yes, I'm off."]]),
  ] } });
  h.flat(noren(76, "#D63A4F", "そば"), 156, 22);
  h.word(0, 30, 44); h.word(1, 60, 44); h.word(2, 90, 44);
  h.lettersBoard(250);
  h.solid(counter(150, "#E9CB8E", DARK_WOOD, 20), 156, 108, 12);
  h.on(pic(26, 14, (r, g) => { dot(g, 13, 8, 13, 6, RED); oval(g, 13, 5, 10, 3, "#FFD98A"); r(16, 1, 2, 7, WOOD); r(8, 3, 4, 3, WHITE); }), 118, 108, 18);
  h.on(pic(8, 10, (r) => { box(r, 0, 2, 8, 8, RED); r(2, 0, 4, 3, COCOA); }), 196, 108, 18);
  for (const x of [112, 150, 188]) h.flat(stool(RED), x, 124);
  h.solid(bigPot(), 244, 100, 12);
  h.solid(machine(), 30, 130, 10);
  h.solid(jars(34, 36, [GOLD, DARK_WOOD]), 254, 164, 10);
  h.solid(barrel(), 30, 188, 10);
  h.room.draw = (g, t) => { g.fillStyle = "rgba(255,255,255,.75)"; for (let i = 0; i < 3; i++) { const up = (t * 8 + i * 6) % 18; g.fillRect(236 + i * 6 + Math.round(Math.sin(t * 2 + i) * 2), 70 - up, 3, 3); } };
  const dishes: [string, string, number][] = [["かけそば", "kake soba, plain soba in soup", 400], ["てんぷらそば", "tenpura soba, with tempura", 700], ["ざるそば", "zaru soba, cold soba", 500]];
  // Kept, so that a ticket paid for is not lost by stepping out. -1: none.
  const held = () => dishes[Number(game.save.flags["houses.sevens.ticket"] ?? -1)] ?? null;
  const hold = (n: number) => { game.save.flags["houses.sevens.ticket"] = n; game.keep(); };
  const vend = () => game.menu("しょっけん", dishes.map((d) => ({ label: d[0], sub: d[1], end: `¥${d[2]}`, pick: () => { game.closeMenu(); if (held()) return game.toast("You have a ticket already. Give it to the cook."); if (!game.pay(d[2])) return game.toast("おかねが たりません (not enough money)"); hold(dishes.indexOf(d)); game.chime("coin"); game.toast(`${d[0]} ticket. Give it to the cook.`); } })), "shokken / Buy your meal ticket first.");
  const serve = () => {
    const paid = held();
    if (!paid) return h.say(L("まず、けんばいき_で しょっけん_を かって ください。", "Please buy a ticket at the machine first."));
    h.run([
      h.choose(L("めん_の かたさ_は？", "How firm the noodles?"), ["かため|katame, firm", "ふつう|futsuu, normal", "やわらかめ|yawarakame, soft"]),
      h.one(
        h.quiz(kq("「七」ばんの おきゃくさま！「七」は？", "... ban no okyakusama! ... wa?", "Customer number 七! How is 七 read?"), "なな|nana", ["ろく|roku", "よん|yon"]),
        h.quiz(kq("おつりは「八」円です。「八」は？", "otsuri wa ... en desu. ... wa?", "Your change is 八 yen. How is 八 read?"), "はち|hachi", ["ろく|roku", "きゅう|kyuu"]),
        h.quiz(kq("せきは「五」ばんです。「五」は？", "seki wa ... ban desu. ... wa?", "Your seat is number 五. How is it read?"), "ご|go", ["し|shi", "く|ku"]),
        h.quiz(kq("「四」人の おきゃくさんです。なんにん？", "... nin no okyakusan desu. nan nin?", "A party of 四. How do you say that many people?"), "よにん|yonin", ["よんにん|yonnin", "しにん|shinin"]),
      ),
      h.one(
        h.ask("おいしい そば_です。どう たべます_か。", "Good soba. How do you eat it?", "ずるずる！|zuruzuru, slurp", "かちかち|kachikachi, clack", "しくしく|shikushiku, sobbing"),
        h.ask("そば_は なに_で たべます_か。", "What do you eat soba with?", "はし|hashi, chopsticks", "スプーン|supuun, a spoon", "て|te, your hands"),
        h.ask("たべおわりました。みせ_を でる まえ_に？", "Finished. What do you say on the way out?", "ごちそうさま|gochisousama", "いただきます|itadakimasu", "おやすみ|oyasumi"),
      ),
    ], () => { hold(-1); h.reward(L("いい たべっぷり_だ_ね！まいど！", "You really enjoyed that! Thanks!"), paid[2] + 120); });
  };
  h.spot(30, 144, "Buy", "しょっけん", vend, { mark: 82 });
  h.host(["しょっけん", "shokken, hand over your ticket", serve], yomi(h, "sevens"));
  return h.room;
};

const tens: RoomMaker = (game) => {
  const h = house(game, "tens", { w: 264, h: 196, floor: ["#C08A5A", "#B68052"], wall: "#E4ECFA", host: { name: "そろばんの せんせい (abacus teacher)", x: 132, y: 92, at: [132, 114], hello: L("いらっしゃい。かず_を かぞえましょう。", "Welcome. Let's count."), talk: [
    open(["なんさい_ですか。", "How old are you?"], ["さんさい_です。", "Three."], ["げんき_な ねこ_だ_ね。", "A lively cat."], ["ひみつ_です。", "It's a secret."], ["ふふ、いい_よ。", "Heh, that's fine."]),
    chatter(["いち、に、さん。つぎ_は？", "One, two, three. What's next?"], ["よん_です。", "Four."], [["ご_です。", "Five."], ["に_です。", "Two."]]),
  ] } });
  h.flat(soroban(84), 132, 46);
  h.word(0, 34, 44); h.word(1, 64, 44); h.word(2, 204, 44);
  h.lettersBoard(242);
  h.solid(counter(54, WOOD, DARK_WISTERIA), 132, 102);
  h.on(soroban(30), 132, 102, 16);
  for (const [x, y] of [[52, 138], [212, 138], [52, 176], [212, 176]] as const) { h.solid(table(38, DARK_WOOD), x, y, 9); h.on(soroban(28), x, y, 12); h.flat(cushion(WISTERIA), x, y + 11); }
  h.flat(tatami(78, 52), 132, 164);
  h.solid(crate(GOLD), 26, 100);
  const n = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"], y = ["", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう", "じゅう"];
  const sums = () => h.run(Array.from({ length: 3 }, (): (() => Step) => () => {
    const answer = 8 + Math.floor(Math.random() * 3), b = 1 + Math.floor(Math.random() * 4), a = answer - b;
    return h.quiz(kq(`${n[a]} たす ${n[b]} は？`, `${read(a)} tasu ${read(b)} wa?`, `What is ${a} plus ${b}?`), `${n[answer]}|${y[answer]}, ${read(answer)}`, [8, 9, 10, 7].filter((x) => x !== answer).slice(0, 2).map((x) => `${n[x]}|${y[x]}, ${read(x)}`));
  }), () => { game.chime("bell"); h.reward(L("ごめいさん！", "Correct to the last bead!"), 200); });
  h.spot(52, 152, "Count", "そろばん", sums, { mark: 112 });
  h.host(["けいさん", "keisan, do sums", sums], yomi(h, "tens"));
  return h.room;
};

const family: RoomMaker = (game) => {
  const h = house(game, "family", { w: 272, h: 200, floor: ["#E8C79A", "#DEBB8C"], wall: "#FFE6EC", host: { name: "おともだち (friend of the family)", x: 186, y: 140, at: [186, 160], hello: L("いらっしゃい！さあ、あがって あがって。", "Come in! Come on in, come in."), talk: [
    open(["かぞく_は なんにん_ですか。", "How many in your family?"], ["さんにん_です。", "Three people."], ["いい_ですね。", "How nice."], ["ひとり_です。", "Just me."], ["いつでも あそび_に きて。", "Come and visit any time."]),
    chatter(["おちゃ_を どうぞ。", "Have some tea."], ["いただきます。", "Thank you."], [["ごちそうさま。", "That was lovely."], ["いって きます。", "I'm off."]]),
  ] } });
  h.word(0, 108, 44); h.word(1, 140, 44); h.word(2, 172, 44);
  h.flat(window_(40, 28), 232, 40);
  h.lettersBoard(70, 30);
  h.solid(sink(), 36, 86, 12);
  h.solid(books(34, 36), 250, 96, 10);
  h.flat(tatami(118, 80), 92, 176);
  h.solid(kotatsu(), 92, 142, 14);
  h.flat(cushion(BLUE), 50, 136); h.flat(cushion(RED), 134, 136); h.flat(cushion(GOLD), 92, 158);
  h.solid(table(32), 236, 150, 9);
  h.on(pic(22, 16, (r) => { box(r, 0, 0, 22, 14, COCOA); r(2, 2, 18, 10, LIGHT_BLUE); r(8, 14, 6, 2, INK); }), 236, 150, 12);
  h.solid(vase(), 252, 190, 6);
  const meet = () => h.run(h.some(4,
    h.quiz(kq("これは だれ？「父」。", "kore wa dare? ...", "Who is this? 父."), "おとうさん|otousan, father", ["おかあさん|okaasan, mother", "ともだち|tomodachi, friend"]),
    h.quiz(kq("これは？「母」。", "kore wa? ...", "And this? 母."), "おかあさん|okaasan, mother", ["おとうさん|otousan, father", "いもうと|imouto, little sister"]),
    h.quiz(kq("じぶんの おかあさんを、ほかの 人に なんと いいますか。", "jibun no okaasan o hoka no hito ni nan to iimasu ka", "Talking to others about your own mother, you say?"), "はは|haha, my mother", ["おかあさん|okaasan, someone's mother", "ちち|chichi, my father"]),
    h.quiz(kq("じぶんの おとうさんを、ほかの 人に なんと いいますか。", "jibun no otousan o hoka no hito ni nan to iimasu ka", "Talking to others about your own father, you say?"), "ちち|chichi, my father", ["おとうさん|otousan, someone's father", "はは|haha, my mother"]),
    h.quiz(kq("「友」は だれ？", "... wa dare?", "Who is a 友?"), "とも|tomo, a friend", ["ちち|chichi, a father", "はは|haha, a mother"]),
    h.ask("おとうさん_の おとうさん_は だれ？", "Who is your father's father?", "おじいさん|ojiisan, grandfather", "おばあさん|obaasan, grandmother", "おじさん|ojisan, uncle"),
    h.ask("おかあさん_の おかあさん_は だれ？", "Who is your mother's mother?", "おばあさん|obaasan, grandmother", "おばさん|obasan, aunt", "おねえさん|oneesan, big sister"),
  ), () => h.reward(L("もう かぞく_みたい_だ_ね。", "You're like family already.")));
  const dinner = () => h.run([
    h.one(
      h.ask("ごはん_の じゅんび。おはし_は さんにん_で なんぜん？", "Set the table. Chopsticks for three: how many pairs?", "さんぜん|sanzen, three pairs", "さんぼん|sanbon, three sticks", "さんまい|sanmai, three sheets"),
      h.ask("おさら_は さんにん_で なんまい？", "Plates for three: how many?", "さんまい|sanmai, three flat things", "さんぼん|sanbon, three long things", "さんにん|sannin, three people"),
      h.ask("コップ_は ふたり_で いくつ？", "Cups for two: how many?", "ふたつ|futatsu, two", "ひとつ|hitotsu, one", "よっつ|yottsu, four"),
    ),
    h.one(
      h.ask("おみそしる_は どこ_に おきます_か。", "Where does the miso soup go?", "みぎ|migi, on the right", "うしろ|ushiro, behind you", "した|shita, underneath"),
      h.ask("ごはん_は どこ_に おきます_か。", "In a Japanese setting, where does the rice bowl go?", "ひだり|hidari, on the left", "うしろ|ushiro, behind you", "した|shita, underneath"),
      h.ask("たべる まえ_に、て_を どう します_か。", "Before eating, what do you do with your hands?", "あらいます|araimasu, wash them", "なげます|nagemasu, throw them", "うります|urimasu, sell them"),
    ),
    h.one(
      h.ask("さあ、たべましょう。", "Right, let's eat.", "いただきます|itadakimasu", "ごちそうさま|gochisousama", "ただいま|tadaima"),
      h.ask("たべおわりました。", "The meal is over. What do you say?", "ごちそうさま|gochisousama", "いただきます|itadakimasu", "いってきます|ittekimasu"),
    ),
  ], () => h.reward(L("おかわり、ある_よ！", "There's more if you like!")));
  h.spot(92, 172, "Sit", "こたつ", meet, { mark: 108 });
  h.spot(36, 100, "Help", "だいどころ", dinner, { mark: 52 });
  h.host(["かぞく", "kazoku, meet the family", meet], ["ごはん", "gohan, set the table", dinner], yomi(h, "family"));
  return h.room;
};

const hours: RoomMaker = (game) => {
  const h = house(game, "hours", { w: 252, h: 204, floor: ["#8E6A5A", "#846151"], wall: "#75645C", host: { name: "とけいばん (clock keeper)", x: 62, y: 130, at: [62, 150], hello: L("とう_の とけい_を みて います。", "I look after the tower clock."), talk: [
    open(["あさ、なんじ_に おきます_か。", "What time do you get up?"], ["しちじ_です。", "At seven."], ["はやい_ですね。", "That's early."], ["くじ_です。", "At nine."], ["ゆっくり_ですね。", "Nice and slow."]),
    chatter(["いま、じかん_が ありますか。", "Have you got time now?"], ["はい、あります。", "Yes, I have."], [["はい、いきます_か。", "Yes, shall you go?"], ["はい、たべました。", "Yes, I ate."]]),
  ] } });
  h.flat(towerFace(), 126, 52);
  h.flat(gear(36, DARK_GOLD), 82, 40); h.flat(gear(28, STONE), 170, 30); h.flat(gear(22, GOLD), 184, 48);
  h.word(0, 30, 44); h.word(2, 222, 44);
  h.lettersBoard(70, 18, 68);
  h.solid(bigBell(), 188, 108, 8);
  h.solid(gear(42, "#857A80"), 34, 100, 10);
  h.word(1, 214, 156);
  h.solid(table(46, DARK_WOOD), 62, 140, 9);
  h.on(gear(16, GOLD), 50, 140, 12); h.on(gear(12, STONE), 72, 140, 12);
  h.flat(rug(64, 36, DARK_WISTERIA, COCOA), 132, 156);
  const times: [string, string, string][] = [["三時", "さんじ", "3:00"], ["三時半", "さんじはん", "3:30"], ["九時", "くじ", "9:00"], ["九時半", "くじはん", "9:30"], ["十二時", "じゅうにじ", "12:00"], ["七時半", "しちじはん", "7:30"]];
  const set = () => h.run(shuffled(times).slice(0, 3).map(([ch, kana, clock]): Step => ({
    q: kq(`はりを ${ch}に して ください。`, "hari o ... ni shite kudasai", "Set the hands. Which time is this?"), hint: "時 (ji) is o'clock, 半 (han) is half past.",
    c: [{ t: clock, ok: true }, ...shuffled(times.filter((o) => o[2] !== clock)).slice(0, 2).map((o) => ({ t: o[2], ok: false }))],
  })), () => h.reward(L("とけい_が ただしく なりました！", "The clock is right again!")));
  const ring = () => {
    const n = 2 + Math.floor(Math.random() * 4);
    const toll = () => { for (let i = 0; i < n; i++) setTimeout(() => game.chime("coin"), i * 550); };
    game.closeMenu();
    toll();
    const names: Record<number, string> = { 1: "一時（いちじ）", 2: "二時（にじ）", 3: "三時（さんじ）", 4: "四時（よじ）", 5: "五時（ごじ）", 6: "六時（ろくじ）" };
    const ask = () => game.menu("なんじですか。", [
      ...shuffled([n, n + 1, n - 1]).map((k) => ({ label: names[k], pick: () => { if (k !== n) { game.chime("bad"); toll(); return ask(); } h.reward(L("せいかい！いい みみ_です。", "Right! Good ears."), 140); } })),
      { label: "もういちど", sub: "mou ichido, ring again", pick: toll },
    ], "nanji desu ka / Count the strokes of the bell. (Turn sound effects on.)");
    setTimeout(ask, n * 550);
  };
  h.spot(188, 122, "Ring", "かね", ring, { mark: 64 });
  h.spot(132, 70, "Set", "はり", set, { mark: 24 });
  h.host(["あわせる", "awaseru, set the clock", set], ["かね", "kane, count the bell", ring], yomi(h, "hours"));
  return h.room;
};

const sizes: RoomMaker = (game) => {
  const h = house(game, "sizes", { w: 240, h: 204, floor: ["#B98A62", "#AF805A"], wall: "#9DB9F2", host: { name: "みはり (watchman)", x: 178, y: 124, at: [178, 144], hello: L("たかい ところ_へ ようこそ！", "Welcome up here!"), talk: [
    open(["たかい ところ_は すき_ですか。", "Do you like high places?"], ["はい、すき_です。", "Yes, I do."], ["ねこ_だから_ね！", "Because you're a cat!"], ["すこし こわい_です。", "They're a bit scary."], ["ゆっくり で いい_ですよ。", "Take it slowly."]),
    chatter(["やま_は どう ですか。", "How is the mountain?"], ["おおきい_ですね。", "It's big."], [["やすい_ですね。", "It's cheap."], ["あまい_ですね。", "It's sweet."]]),
  ] } });
  h.flat(window_(84, 36), 120, 46);
  h.word(0, 30, 44); h.word(1, 56, 44 + 0);
  h.lettersBoard(196);
  h.solid(ladder(), 216, 94, 8);
  h.solid(bigBell(), 30, 112, 8);
  h.word(2, 96, 112);
  h.solid(table(38), 178, 132, 9);
  h.on(pic(26, 12, (r) => { box(r, 0, 2, 20, 8, DARK_WOOD); r(19, 0, 6, 12, INK); }), 178, 132, 12);
  h.solid(barrel(), 30, 170, 10); h.solid(crate(STONE), 212, 182);
  const pairs: [string, string, string, string][] = [["大きい", "おおきい", "ookii", "big"], ["小さい", "ちいさい", "chiisai", "small"], ["高い", "たかい", "takai", "tall"]];
  const sizeIcon = (kind: string) => pic(20, 24, (r, g) => { if (kind === "big") dot(g, 10, 13, 10, 10, CORAL); else if (kind === "small") dot(g, 10, 20, 4, 4, CORAL); else box(r, 7, 1, 6, 23, CORAL); });
  const compare = () => h.run(shuffled(pairs).map(([ch, kana, ro, en]): Step => ({
    q: kq(`${ch}のは どれですか。`, `${ro} no wa dore desu ka`, `Which one is ${kana}?`), hint: `${ch} is read ${kana}: ${en}.`,
    c: pairs.map((p) => ({ t: "これ", icon: sizeIcon(p[3]), ok: p[0] === ch })),
  })), () => h.reward(L("め_が いい_ですね！", "Sharp eyes!")));
  h.spot(216, 108, "Climb", "はしご", () => h.say(kq("高い！まちが 小さく みえます。", "takai! machi ga chiisaku miemasu", "How high! The town looks tiny.")), { mark: 36 });
  h.spot(178, 160, "Look", "とおめがね", compare, { mark: 102 });
  h.host(["くらべる", "kuraberu, compare sizes", compare], yomi(h, "sizes"));
  return h.room;
};

const middle: RoomMaker = (game) => {
  const h = house(game, "middle", { w: 288, h: 214, floor: ["#C08A5A", "#B68052"], wall: "#FFF0E0", host: { name: "おかみさん (innkeeper)", x: 210, y: 146, at: [210, 166], hello: L("ようこそ、おいで くださいました。", "Welcome, we're so glad you came."), talk: [
    open(["おちゃ_と おみず、どちら_が いい_ですか。", "Tea or water?"], ["おちゃ_を ください。", "Tea, please."], ["はい、すぐ おもちします。", "I'll bring it right away."], ["おみず_を ください。", "Water, please."], ["つめたい おみず_ですね。", "Cold water, then."]),
    chatter(["おふろ_は いつでも どうぞ。", "Use the bath any time."], ["ありがとう ございます。", "Thank you very much."], [["いって きます。", "I'm off."], ["ごちそうさま。", "That was lovely."]]),
  ] } });
  h.flat(fusuma(), 84, 52);
  h.word(0, 156, 44); h.word(1, 186, 44); h.word(2, 216, 44);
  h.lettersBoard(260);
  h.flat(tatami(170, 118), 90, 184);
  h.solid(futonBed(DARK_WISTERIA), 32, 114, 24);
  h.solid(table(46, DARK_WOOD), 104, 130, 10);
  h.on(pic(30, 10, (r, g) => { box(r, 2, 2, 9, 8, BLUE); box(r, 13, 0, 8, 10, CREAM); dot(g, 25, 7, 5, 3, PINK); }), 104, 130, 12);
  h.flat(cushion(RED), 72, 128); h.flat(cushion(RED), 136, 128);
  h.solid(vase(WHITE, DARK_WISTERIA), 140, 90, 6);
  h.solid(paperLamp(), 268, 100, 6);
  h.solid(counter(46, WOOD, COCOA), 210, 154);
  h.solid(pic(36, 22, (r) => { box(r, 0, 0, 36, 22, WOOD); r(1, 10, 34, 2, DARK_WOOD); for (const x of [4, 20]) { r(x, 5, 5, 4, COCOA); r(x + 7, 5, 5, 4, COCOA); r(x, 16, 5, 4, RED); } }), 250, 204, 10);
  const stay = () => h.run([
    h.one(
      h.ask("げんかん_です。くつ_は？", "At the entrance. Your shoes?", "ぬぎます|nugimasu, take them off", "はきます|hakimasu, put them on", "なげます|nagemasu, throw them"),
      h.ask("たたみ_の へや_です。スリッパ_は？", "A tatami room. Your slippers?", "ぬぎます|nugimasu, take them off", "はきます|hakimasu, put them on", "あらいます|araimasu, wash them"),
    ),
    h.one(
      h.ask("ゆかた_は どちら_が うえ_ですか。", "Which side of a yukata goes on top?", "ひだり|hidari, the left side over the right", "みぎ|migi, the right side over the left"),
      h.ask("りょかん_で きる ふく_は？", "What do guests wear at a Japanese inn?", "ゆかた|yukata, a light robe", "みずぎ|mizugi, a swimsuit", "コート|kooto, a coat"),
    ),
    h.one(
      h.quiz(kq("かぎは はこの「中」です。", "kagi wa hako no ... desu", "Your key is 中 the box. Which is it?"), "なか|naka, inside", ["うえ|ue, up", "した|shita, down"]),
      h.quiz(kq("おふろは「上」の かいです。", "ofuro wa ... no kai desu", "The bath is on the 上 floor. Which is it?"), "うえ|ue, up", ["なか|naka, the middle", "した|shita, down"]),
      h.quiz(kq("しょくどうは「下」の かいです。", "shokudou wa ... no kai desu", "The dining room is on the 下 floor. Which is it?"), "した|shita, down", ["うえ|ue, up", "なか|naka, the middle"]),
    ),
    h.one(
      h.ask("おゆうしょく_です。", "Supper is served.", "いただきます|itadakimasu", "おはようございます|ohayou gozaimasu", "いってきます|ittekimasu"),
      h.ask("おちゃ_を もらいました。", "You are given tea. What do you say?", "ありがとう ございます|arigatou gozaimasu", "ごめんください|gomen kudasai", "いってらっしゃい|itterasshai"),
    ),
    h.one(
      h.ask("ふとん_で ねます。", "Time to sleep on the futon.", "おやすみなさい|oyasuminasai", "こんにちは|konnichiwa", "ただいま|tadaima"),
      h.ask("あさ_です。おかみさん_に あいさつ。", "Morning. Greet the innkeeper.", "おはようございます|ohayou gozaimasu", "おやすみなさい|oyasuminasai", "こんばんは|konbanwa"),
    ),
  ], () => h.reward(L("おはよう ございます。よく おやすみ_でした_ね。", "Good morning. You slept well."), 250));
  h.spot(32, 126, "Sleep", "ふとん", () => h.say(L("ふかふか_だ_ね。", "So soft and fluffy.")), { mark: 62 });
  h.spot(104, 144, "Stay", "おへや", stay, { mark: 100 });
  h.host(["とまる", "tomaru, stay the night", stay], yomi(h, "middle"));
  return h.room;
};

const sides: RoomMaker = (game) => {
  const h = house(game, "sides", { w: 268, h: 200, floor: ["#D9B48A", "#CFA97F"], wall: "#FFEBC2", host: { name: "かんばんや (signpost maker)", x: 132, y: 104, at: [132, 126], hello: L("いらっしゃい。かんばん_を つくって います。", "Welcome. I make signposts."), talk: [
    open(["えき_へ いきますか、こうえん_へ いきますか。", "Off to the station or the park?"], ["えき_です。", "The station."], ["この みち_を まっすぐ_ですよ。", "Straight along this road."], ["こうえん_です。", "The park."], ["はな_が きれい_ですよ。", "The flowers are lovely."]),
    chatter(["みち_が わかりますか。", "Do you know the way?"], ["いいえ、おしえて ください。", "No, please tell me."], [["いいえ、たべて ください。", "No, please eat."], ["いいえ、ねて ください。", "No, please sleep."]]),
  ] } });
  h.word(1, 24, 44); h.word(2, 134, 44); h.word(0, 244, 44);
  h.flat(arrowBoard("えき", true), 70, 30); h.flat(arrowBoard("うみ", false), 200, 30);
  h.lettersBoard(184);
  h.solid(sawhorse(), 52, 100, 10);
  h.solid(counter(56, WOOD, DARK_WOOD), 132, 112);
  h.on(arrowBoard("まち", false), 132, 112, 16);
  h.solid(pic(30, 40, (r, g) => { r(13, 0, 4, 38, DARK_WOOD); for (const [y, c] of [[3, CORAL], [13, GOLD], [23, LILAC]] as const) box(r, 2 + (y % 2) * 4, y, 24, 8, c); box(r, 6, 35, 18, 5, STONE); void g; }), 232, 110, 8);
  h.solid(jars(34, 36, [RED, BLUE, GOLD]), 34, 160, 10);
  h.solid(sawhorse(), 220, 164, 10);
  h.solid(crate(WOOD), 236, 192);
  const places: [string, string][] = [["えき", "eki, the station"], ["うみ", "umi, the sea"], ["しろ", "shiro, the castle"], ["がっこう", "gakkou, the school"]];
  const direct = () => h.run(shuffled([["右", "みぎ", "migi", "right", "→"], ["左", "ひだり", "hidari", "left", "←"], ["前", "まえ", "mae", "in front", "↑"], ["後ろ", "うしろ", "ushiro", "behind", "↓"]]).map(([ch, kana, ro, en, arrow], i): Step => {
    if (i === 0) places.sort(() => Math.random() - 0.5);
    return {
    q: kq(`${places[i][0]}は ${ch}です。`, `${places[i][0] === "がっこう" ? "gakkou" : places[i][1].split(",")[0]} wa ${ro} desu`, `Paint the arrow: ${places[i][1].split(", ")[1]} is which way?`),
    hint: `${ch} is read ${kana}: ${en}.`,
    c: ["→", "←", "↑", "↓"].map((a) => ({ t: a, s: { "→": "right", "←": "left", "↑": "ahead", "↓": "back" }[a], ok: a === arrow })),
  }; }), () => h.reward(L("いい かんばん_が できました！", "Fine signs, all of them!"), 180));
  h.spot(52, 114, "Paint", "かんばん", direct, { mark: 68 });
  h.host(["てつだう", "tetsudau, paint the signs", direct], yomi(h, "sides"));
  return h.room;
};

const words: RoomMaker = (game) => {
  const h = house(game, "words", { w: 272, h: 200, floor: ["#B97F5C", "#AF7553"], wall: "#DCCEFC", host: { name: "ことばの せんせい (language teacher)", x: 136, y: 100, at: [136, 122], hello: L("こんにちは。にほんご_の べんきょう_ですか。", "Hello. Here to study Japanese?"), talk: [
    open(["どうして にほんご_を べんきょう して いますか。", "Why are you learning Japanese?"], ["にほん_へ いきたい_です。", "I want to go to Japan."], ["すてき_ですね！", "How lovely!"], ["ともだち_と はなしたい_です。", "I want to talk with friends."], ["いい りゆう_ですね。", "That's a good reason."]),
    chatter(["わかりましたか。", "Did you understand?"], ["はい、わかりました。", "Yes, I did."], [["はい、たべました。", "Yes, I ate."], ["はい、ねました。", "Yes, I slept."]]),
  ] } });
  h.word(0, 44, 44); h.word(1, 136, 44);
  h.flat(scroll("読書"), 88, 46); h.flat(scroll("国語"), 188, 46);
  h.lettersBoard(232);
  h.solid(books(48, 44), 34, 102, 12); h.solid(books(48, 44), 238, 102, 12);
  h.solid(counter(52, WOOD, DARK_WISTERIA), 136, 108);
  h.word(2, 68, 146);
  h.solid(globe(), 208, 138, 8);
  for (const x of [112, 164]) { h.solid(desk(), x, 160, 9); h.flat(stool(CORAL), x, 172); }
  h.flat(rug(96, 40, CORAL, DARK_CORAL), 136, 178);
  h.solid(vase(), 248, 188, 6);
  const lines: [string, string, string, string, string, string][] = [
    ["わたしは 本を よみます。", "watashi wa hon o yomimasu", "なにを よみますか。|nani o yomimasu ka", "本|hon, a book", "川|kawa, a river", "車|kuruma, a car"],
    ["友だちは 学校へ いきます。", "tomodachi wa gakkou e ikimasu", "どこへ いきますか。|doko e ikimasu ka", "学校|gakkou, school", "山|yama, a mountain", "中|naka, inside"],
    ["あしたは 雨です。", "ashita wa ame desu", "てんきは？|tenki wa?", "雨|ame, rain", "日|hi, sun", "火|hi, fire"],
    ["父は 電車に のります。", "chichi wa densha ni norimasu", "なにに のりますか。|nani ni norimasu ka", "電車|densha, train", "車|kuruma, car", "山|yama, mountain"],
    ["母は 川へ いきます。", "haha wa kawa e ikimasu", "どこへ いきますか。|doko e ikimasu ka", "川|kawa, a river", "山|yama, a mountain", "学校|gakkou, school"],
    ["友だちは 車が すきです。", "tomodachi wa kuruma ga suki desu", "なにが すきですか。|nani ga suki desu ka", "車|kuruma, a car", "本|hon, a book", "雨|ame, rain"],
    ["山に 木が あります。", "yama ni ki ga arimasu", "山に なにが ありますか。|yama ni nani ga arimasu ka", "木|ki, a tree", "水|mizu, water", "火|hi, fire"],
    ["わたしは 水を のみます。", "watashi wa mizu o nomimasu", "なにを のみますか。|nani o nomimasu ka", "水|mizu, water", "土|tsuchi, earth", "金|kane, money"],
    ["こんやは 月が きれいです。", "kon'ya wa tsuki ga kirei desu", "なにが きれいですか。|nani ga kirei desu ka", "月|tsuki, the moon", "日|hi, the sun", "木|ki, a tree"],
  ];
  const read_ = () => h.run(shuffled(lines).slice(0, 3).flatMap(([ja, ro, ask, ...options]): Step[] => [
    { q: kq(ja, ro, "Read it, then answer."), c: [{ t: "つぎ", s: "tsugi, the question" }] },
    h.quiz(kq(...(ask.split("|") as [string, string]), "Which answer fits the sentence?"), options[0], options.slice(1), { hint: `The sentence was: ${ja} (${ro})` }),
  ]), () => h.reward(L("どくしょ、じょうず_です_ね！", "You're good at reading!"), 180));
  h.spot(112, 186, "Read", "どくしょ", read_, { mark: 134 });
  h.host(["よむ", "yomu, a reading lesson", read_], yomi(h, "words"));
  return h.room;
};

export const kanji: Record<string, RoomMaker> = { dumplings, mountain, pottery, moon, photo, "old-school": school, trains, bank, castle, sevens, tens, family, hours, sizes, middle, sides, words };
